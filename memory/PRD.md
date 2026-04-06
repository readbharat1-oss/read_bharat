# Zyntra Tools - Product Requirements Document

## Project Overview
**Name:** Zyntra Tools  
**Type:** AI-powered SaaS Platform  
**Primary Feature:** AI Email Writing & Cold Email Generation  
**Created:** April 6, 2026

---

## User Personas

### Primary User: Sales Professional
- Needs to send personalized cold emails at scale
- Values time efficiency
- Wants professional, conversion-focused copy

### Secondary User: Marketer/Growth Hacker
- Creates outreach campaigns
- Needs follow-up email sequences
- Tests different tones and approaches

---

## Core Requirements (Static)

1. **Authentication**
   - JWT-based email/password auth
   - Google OAuth social login
   - Protected routes for dashboard

2. **AI Email Generation**
   - Cold emails, follow-ups, introductions, sales pitches
   - Customizable tone (professional, casual, formal, friendly)
   - Adjustable length (short, medium, long)
   - Powered by Claude Sonnet 4.5

3. **Subscription Model**
   - Free tier: 5 emails/month
   - Pro tier: ₹499/month, 100 emails
   - Business tier: ₹1,499/month, unlimited

4. **User Dashboard**
   - Email generation history
   - Credits tracking
   - Quick actions

---

## What's Been Implemented

### April 6, 2026 - MVP Launch
- [x] Landing page with hero, features, pricing sections
- [x] User authentication (signup/login)
- [x] Google OAuth integration (Emergent Auth)
- [x] Protected dashboard
- [x] AI email generator with Claude API
- [x] Email history page
- [x] Pricing page with 3 tiers
- [x] Subscription system (Razorpay - demo mode)
- [x] User profile & stats
- [x] Swiss design system (Outfit + IBM Plex Sans fonts)

---

## Prioritized Backlog

### P0 (Critical) - Completed
- [x] Core email generation
- [x] User authentication
- [x] Dashboard

### P1 (High Priority) - Next Phase
- [ ] Configure Razorpay with real API keys
- [ ] Email templates library
- [ ] Copy to clipboard fix (HTTPS requirement)

### P2 (Medium Priority)
- [ ] Email performance analytics
- [ ] A/B testing for subject lines
- [ ] Team collaboration features
- [ ] API access for Business tier

### P3 (Nice to Have)
- [ ] Chrome extension
- [ ] Email scheduling
- [ ] CRM integrations (Salesforce, HubSpot)

---

## Architecture

### Tech Stack
- **Frontend:** React 19, Tailwind CSS, Shadcn/UI
- **Backend:** FastAPI (Python)
- **Database:** MongoDB
- **AI:** Claude Sonnet 4.5 via Emergent LLM Key
- **Auth:** JWT + Google OAuth
- **Payments:** Razorpay (demo mode)

### API Endpoints
- `/api/auth/*` - Authentication
- `/api/emails/*` - Email generation
- `/api/subscriptions/*` - Subscription management
- `/api/users/*` - User management

---

## Next Tasks

1. **Configure Razorpay**
   - Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env
   - Test payment flow in test mode
   - Enable webhook for subscription events

2. **Add Email Templates**
   - Pre-built templates for common use cases
   - Save favorite templates

3. **Analytics Dashboard**
   - Track email performance
   - Open rates, response rates (if integrated with email clients)
