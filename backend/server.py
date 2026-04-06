from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import bcrypt
import jwt
import secrets
import httpx
from datetime import datetime, timezone, timedelta
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
from emergentintegrations.llm.chat import LlmChat, UserMessage

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', secrets.token_hex(32))
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7

# Emergent LLM Key for Claude
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app
app = FastAPI(title="Zyntra Tools API", version="1.0.0")

# Create routers
api_router = APIRouter(prefix="/api")
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
email_router = APIRouter(prefix="/emails", tags=["Email Generator"])
subscription_router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])
user_router = APIRouter(prefix="/users", tags=["Users"])

# ============== MODELS ==============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "user"
    subscription_plan: str = "free"
    email_credits: int = 5
    created_at: datetime

class EmailGenerateRequest(BaseModel):
    email_type: str  # cold_email, follow_up, introduction, sales_pitch
    recipient_name: str
    recipient_company: Optional[str] = None
    context: str
    tone: str = "professional"  # professional, casual, formal, friendly
    length: str = "medium"  # short, medium, long

class EmailResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    subject: str
    body: str
    email_type: str
    created_at: datetime

class SubscriptionPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    plan_id: str
    name: str
    price: int  # in paise
    credits_per_month: int
    features: List[str]

# ============== AUTH HELPERS ==============

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "type": "access"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
        "type": "refresh"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============== AUTH ROUTES ==============

@auth_router.post("/register")
async def register(user_data: UserCreate, response: Response):
    email = user_data.email.lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    hashed = hash_password(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "email": email,
        "name": user_data.name,
        "password_hash": hashed,
        "picture": None,
        "role": "user",
        "subscription_plan": "free",
        "email_credits": 2,  # 2 free emails for everyone
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(user_doc)
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    user_doc.pop("password_hash", None)
    user_doc.pop("_id", None)
    return user_doc

@auth_router.post("/login")
async def login(user_data: UserLogin, response: Response):
    email = user_data.email.lower()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(user["user_id"], email)
    refresh_token = create_refresh_token(user["user_id"])
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    user.pop("password_hash", None)
    return user

@auth_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")
    return {"message": "Logged out successfully"}

@auth_router.get("/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return user

@auth_router.post("/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        access_token = create_access_token(user["user_id"], user["email"])
        response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
        return {"message": "Token refreshed"}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# Google OAuth Session endpoint
@auth_router.post("/google/session")
async def google_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    # Call Emergent Auth to get user data
    async with httpx.AsyncClient() as client_http:
        resp = await client_http.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        google_user = resp.json()
    
    email = google_user["email"].lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing:
        user_id = existing["user_id"]
        # Update user info if needed
        await db.users.update_one(
            {"email": email},
            {"$set": {"name": google_user["name"], "picture": google_user.get("picture")}}
        )
        user = await db.users.find_one({"email": email}, {"_id": 0})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user = {
            "user_id": user_id,
            "email": email,
            "name": google_user["name"],
            "picture": google_user.get("picture"),
            "password_hash": None,  # No password for OAuth users
            "role": "user",
            "subscription_plan": "free",
            "email_credits": 2,  # 2 free emails for everyone
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user)
    
    # Store session token
    session_token = google_user.get("session_token")
    if session_token:
        await db.user_sessions.insert_one({
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
            "created_at": datetime.now(timezone.utc)
        })
    
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    user_response = {k: v for k, v in user.items() if k != "password_hash" and k != "_id"}
    return user_response

# ============== EMAIL GENERATOR ROUTES ==============

@email_router.post("/generate", response_model=EmailResponse)
async def generate_email(request: Request, email_request: EmailGenerateRequest):
    user = await get_current_user(request)
    
    # Check credits
    if user["email_credits"] <= 0 and user["subscription_plan"] == "free":
        raise HTTPException(status_code=403, detail="No email credits remaining. Please upgrade your plan.")
    
    # Build prompt for Claude
    length_guide = {"short": "2-3 sentences", "medium": "4-6 sentences", "long": "7-10 sentences"}
    
    system_prompt = f"""You are an expert email copywriter. Write a {email_request.email_type.replace('_', ' ')} email.
Tone: {email_request.tone}
Length: {length_guide.get(email_request.length, 'medium')}

Generate ONLY the email content in this exact format:
SUBJECT: [Your subject line here]
BODY:
[Your email body here]

Do not include any other text or explanations."""

    user_prompt = f"""Write an email to {email_request.recipient_name}"""
    if email_request.recipient_company:
        user_prompt += f" at {email_request.recipient_company}"
    user_prompt += f".\n\nContext/Purpose: {email_request.context}"
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"email_{uuid.uuid4().hex[:8]}",
            system_message=system_prompt
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        
        message = UserMessage(text=user_prompt)
        response_text = await chat.send_message(message)
        
        # Parse response
        subject = ""
        body = ""
        if "SUBJECT:" in response_text and "BODY:" in response_text:
            parts = response_text.split("BODY:")
            subject = parts[0].replace("SUBJECT:", "").strip()
            body = parts[1].strip()
        else:
            subject = f"Re: {email_request.context[:50]}"
            body = response_text
        
        # Save to database
        email_id = f"email_{uuid.uuid4().hex[:12]}"
        email_doc = {
            "id": email_id,
            "user_id": user["user_id"],
            "subject": subject,
            "body": body,
            "email_type": email_request.email_type,
            "recipient_name": email_request.recipient_name,
            "recipient_company": email_request.recipient_company,
            "created_at": datetime.now(timezone.utc)
        }
        await db.generated_emails.insert_one(email_doc)
        
        # Deduct credit for free users
        if user["subscription_plan"] == "free":
            await db.users.update_one(
                {"user_id": user["user_id"]},
                {"$inc": {"email_credits": -1}}
            )
        
        return EmailResponse(
            id=email_id,
            subject=subject,
            body=body,
            email_type=email_request.email_type,
            created_at=email_doc["created_at"]
        )
    except Exception as e:
        logger.error(f"Email generation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate email. Please try again.")

@email_router.get("/history", response_model=List[EmailResponse])
async def get_email_history(request: Request):
    user = await get_current_user(request)
    emails = await db.generated_emails.find(
        {"user_id": user["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    return emails

# ============== SUBSCRIPTION ROUTES ==============

PLANS = [
    {
        "plan_id": "basic",
        "name": "Basic",
        "price": 2900,  # $29 in cents
        "credits_per_month": 60,
        "features": ["60 emails/month", "All templates", "Email history", "Basic support"]
    },
    {
        "plan_id": "premium",
        "name": "Premium",
        "price": 5900,  # $59 in cents
        "credits_per_month": 150,
        "features": ["150 emails/month", "All templates", "Priority support", "Email history", "Advanced analytics"]
    },
    {
        "plan_id": "premium_pro",
        "name": "Premium Pro",
        "price": 7900,  # $79 in cents
        "credits_per_month": -1,  # Unlimited
        "features": ["Unlimited emails", "All templates", "Priority support", "API access", "Team features", "Dedicated account manager"]
    }
]

@subscription_router.get("/plans", response_model=List[SubscriptionPlan])
async def get_plans():
    return PLANS

@subscription_router.post("/create-order")
async def create_subscription_order(request: Request):
    user = await get_current_user(request)
    body = await request.json()
    plan_id = body.get("plan_id")
    
    plan = next((p for p in PLANS if p["plan_id"] == plan_id), None)
    if not plan:
        raise HTTPException(status_code=400, detail="Invalid plan")
    
    if plan["price"] == 0:
        raise HTTPException(status_code=400, detail="Free plan doesn't require payment")
    
    # Check for Razorpay keys
    razorpay_key = os.environ.get("RAZORPAY_KEY_ID")
    razorpay_secret = os.environ.get("RAZORPAY_KEY_SECRET")
    
    if not razorpay_key or not razorpay_secret:
        # Return mock order for demo (Razorpay keys not configured)
        return {
            "order_id": f"order_mock_{uuid.uuid4().hex[:12]}",
            "amount": plan["price"],
            "currency": "INR",
            "plan_id": plan_id,
            "key_id": "mock_key",
            "mock": True,
            "message": "Razorpay not configured. This is a demo order."
        }
    
    import razorpay
    razorpay_client = razorpay.Client(auth=(razorpay_key, razorpay_secret))
    
    order = razorpay_client.order.create({
        "amount": plan["price"],
        "currency": "USD",
        "receipt": f"rcpt_{user['user_id'][:8]}",
        "payment_capture": 1
    })
    
    return {
        "order_id": order["id"],
        "amount": order["amount"],
        "currency": order["currency"],
        "plan_id": plan_id,
        "key_id": razorpay_key
    }

@subscription_router.post("/verify-payment")
async def verify_payment(request: Request):
    user = await get_current_user(request)
    body = await request.json()
    
    plan_id = body.get("plan_id")
    plan = next((p for p in PLANS if p["plan_id"] == plan_id), None)
    
    if not plan:
        raise HTTPException(status_code=400, detail="Invalid plan")
    
    # For mock orders, just upgrade the user
    if body.get("mock"):
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {
                "subscription_plan": plan_id,
                "email_credits": plan["credits_per_month"] if plan["credits_per_month"] > 0 else 9999
            }}
        )
        return {"status": "success", "message": "Demo upgrade successful", "plan": plan_id}
    
    # Verify with Razorpay
    razorpay_key = os.environ.get("RAZORPAY_KEY_ID")
    razorpay_secret = os.environ.get("RAZORPAY_KEY_SECRET")
    
    if not razorpay_key or not razorpay_secret:
        raise HTTPException(status_code=500, detail="Payment service not configured")
    
    import razorpay
    razorpay_client = razorpay.Client(auth=(razorpay_key, razorpay_secret))
    
    try:
        razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": body["razorpay_order_id"],
            "razorpay_payment_id": body["razorpay_payment_id"],
            "razorpay_signature": body["razorpay_signature"]
        })
        
        # Update user subscription
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {
                "subscription_plan": plan_id,
                "email_credits": plan["credits_per_month"] if plan["credits_per_month"] > 0 else 9999
            }}
        )
        
        # Save payment record
        await db.payments.insert_one({
            "payment_id": body["razorpay_payment_id"],
            "order_id": body["razorpay_order_id"],
            "user_id": user["user_id"],
            "plan_id": plan_id,
            "amount": plan["price"],
            "status": "completed",
            "created_at": datetime.now(timezone.utc)
        })
        
        return {"status": "success", "plan": plan_id}
    except Exception as e:
        logger.error(f"Payment verification failed: {e}")
        raise HTTPException(status_code=400, detail="Payment verification failed")

# ============== USER ROUTES ==============

@user_router.get("/profile")
async def get_profile(request: Request):
    user = await get_current_user(request)
    return user

@user_router.put("/profile")
async def update_profile(request: Request):
    user = await get_current_user(request)
    body = await request.json()
    
    update_data = {}
    if "name" in body:
        update_data["name"] = body["name"]
    
    if update_data:
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": update_data}
        )
    
    updated_user = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return updated_user

@user_router.get("/stats")
async def get_user_stats(request: Request):
    user = await get_current_user(request)
    
    # Get email count
    email_count = await db.generated_emails.count_documents({"user_id": user["user_id"]})
    
    # Get recent emails
    recent_emails = await db.generated_emails.find(
        {"user_id": user["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).limit(5).to_list(5)
    
    return {
        "total_emails_generated": email_count,
        "credits_remaining": user["email_credits"],
        "subscription_plan": user["subscription_plan"],
        "recent_emails": recent_emails
    }

# ============== ROOT ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "Welcome to Zyntra Tools API", "version": "1.0.0"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include routers
api_router.include_router(auth_router)
api_router.include_router(email_router)
api_router.include_router(subscription_router)
api_router.include_router(user_router)
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
async def startup():
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.users.create_index("user_id", unique=True)
    await db.generated_emails.create_index("user_id")
    await db.user_sessions.create_index("session_token")
    logger.info("Zyntra Tools API started successfully")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
