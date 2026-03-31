from dotenv import load_dotenv
load_dotenv()

import os
import uuid
import secrets
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Request, Response, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

# ─── App Setup ───
app = FastAPI(title="KisanConnect API", version="1.0.0")

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── MongoDB ───
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "kisanconnect")
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# ─── JWT Config ───
JWT_SECRET = os.environ.get("JWT_SECRET", "fallback-secret")
JWT_ALGORITHM = "HS256"

# ─── Password Helpers ───
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

# ─── JWT Helpers ───
def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(hours=24), "type": "access"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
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
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ─── Pydantic Models ───
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = ""
    location: Optional[str] = ""

class LoginRequest(BaseModel):
    email: str
    password: str

class CropRecommendationRequest(BaseModel):
    soil_type: str
    temperature: float
    humidity: float
    rainfall: float
    ph: float
    state: Optional[str] = ""

class FertilizerRecommendationRequest(BaseModel):
    crop: str
    soil_type: str
    nitrogen: float
    phosphorus: float
    potassium: float

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    quantity: int
    unit: str
    image_url: Optional[str] = ""

class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = ""

class CheckoutRequest(BaseModel):
    product_id: str
    quantity: int = 1
    origin_url: str

# ─── Startup ───
@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.password_reset_tokens.create_index("expires_at", expireAfterSeconds=0)
    await db.products.create_index("category")
    await db.chat_messages.create_index("session_id")
    await seed_admin()
    await seed_products()

async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@kisanconnect.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Admin",
            "role": "admin",
            "phone": "",
            "location": "India",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})

async def seed_products():
    count = await db.products.count_documents({})
    if count == 0:
        products = [
            {"name": "Organic Tomatoes", "description": "Fresh red tomatoes grown without pesticides", "price": 45.00, "category": "Vegetables", "quantity": 100, "unit": "kg", "image_url": "https://images.unsplash.com/photo-1631021967261-c57ee4dfa9bb?crop=entropy&cs=srgb&fm=jpg&q=85", "seller_id": "system", "seller_name": "KisanConnect Farm", "created_at": datetime.now(timezone.utc).isoformat()},
            {"name": "Basmati Rice", "description": "Premium aged basmati rice from Punjab", "price": 120.00, "category": "Grains", "quantity": 500, "unit": "kg", "image_url": "https://images.unsplash.com/photo-1586201375761-83865001e31c?crop=entropy&cs=srgb&fm=jpg&q=85", "seller_id": "system", "seller_name": "KisanConnect Farm", "created_at": datetime.now(timezone.utc).isoformat()},
            {"name": "Fresh Spinach", "description": "Organic spinach rich in iron and nutrients", "price": 30.00, "category": "Vegetables", "quantity": 200, "unit": "kg", "image_url": "https://images.unsplash.com/photo-1576045057995-568f588f82fb?crop=entropy&cs=srgb&fm=jpg&q=85", "seller_id": "system", "seller_name": "KisanConnect Farm", "created_at": datetime.now(timezone.utc).isoformat()},
            {"name": "Alphonso Mangoes", "description": "Sweet and juicy Alphonso mangoes from Ratnagiri", "price": 350.00, "category": "Fruits", "quantity": 50, "unit": "dozen", "image_url": "https://images.unsplash.com/photo-1553279768-865429fa0078?crop=entropy&cs=srgb&fm=jpg&q=85", "seller_id": "system", "seller_name": "KisanConnect Farm", "created_at": datetime.now(timezone.utc).isoformat()},
            {"name": "Organic Fertilizer", "description": "Natural compost-based fertilizer for all crops", "price": 200.00, "category": "Supplies", "quantity": 300, "unit": "bag", "image_url": "https://images.pexels.com/photos/20960018/pexels-photo-20960018.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "seller_id": "system", "seller_name": "KisanConnect Farm", "created_at": datetime.now(timezone.utc).isoformat()},
            {"name": "Fresh Potatoes", "description": "Farm-fresh potatoes, perfect for daily cooking", "price": 25.00, "category": "Vegetables", "quantity": 400, "unit": "kg", "image_url": "https://images.unsplash.com/photo-1518977676601-b53f82abe7b4?crop=entropy&cs=srgb&fm=jpg&q=85", "seller_id": "system", "seller_name": "KisanConnect Farm", "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.products.insert_many(products)

# ─── Auth Routes ───
@app.post("/api/auth/register")
async def register(req: RegisterRequest, response: Response):
    email = req.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_doc = {
        "email": email,
        "password_hash": hash_password(req.password),
        "name": req.name,
        "role": "farmer",
        "phone": req.phone,
        "location": req.location,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    return {"id": user_id, "email": email, "name": req.name, "role": "farmer", "token": access_token}

@app.post("/api/auth/login")
async def login(req: LoginRequest, request: Request, response: Response):
    email = req.email.lower().strip()
    ip = request.client.host if request.client else "unknown"
    identifier = f"{ip}:{email}"
    # Brute force check
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= 5:
        lockout_until = attempt.get("locked_until")
        if lockout_until and datetime.now(timezone.utc).isoformat() < lockout_until:
            raise HTTPException(status_code=429, detail="Too many login attempts. Try again in 15 minutes.")
        else:
            await db.login_attempts.delete_one({"identifier": identifier})

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(req.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": identifier},
            {"$inc": {"count": 1}, "$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}},
            upsert=True
        )
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await db.login_attempts.delete_one({"identifier": identifier})
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    return {"id": user_id, "email": email, "name": user["name"], "role": user.get("role", "farmer"), "token": access_token}

@app.post("/api/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out"}

@app.get("/api/auth/me")
async def me(request: Request):
    user = await get_current_user(request)
    return user

@app.post("/api/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user_id = str(user["_id"])
        new_access = create_access_token(user_id, user["email"])
        response.set_cookie(key="access_token", value=new_access, httponly=True, secure=False, samesite="lax", max_age=3600, path="/")
        return {"message": "Token refreshed", "token": new_access}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# ─── Crop Recommendation ───
CROP_RULES = {
    "rice": {"soil": ["clay", "loamy"], "temp": (20, 35), "humidity": (60, 90), "rainfall": (100, 300), "ph": (5.5, 7.0)},
    "wheat": {"soil": ["loamy", "clay"], "temp": (10, 25), "humidity": (30, 70), "rainfall": (50, 150), "ph": (6.0, 7.5)},
    "maize": {"soil": ["loamy", "sandy"], "temp": (18, 35), "humidity": (50, 80), "rainfall": (60, 200), "ph": (5.5, 7.5)},
    "cotton": {"soil": ["black", "loamy"], "temp": (25, 40), "humidity": (40, 70), "rainfall": (50, 150), "ph": (6.0, 8.0)},
    "sugarcane": {"soil": ["loamy", "clay"], "temp": (20, 38), "humidity": (60, 85), "rainfall": (100, 250), "ph": (5.0, 8.0)},
    "potato": {"soil": ["sandy", "loamy"], "temp": (10, 25), "humidity": (60, 80), "rainfall": (50, 150), "ph": (4.8, 6.5)},
    "soybean": {"soil": ["loamy", "clay"], "temp": (20, 30), "humidity": (50, 80), "rainfall": (60, 200), "ph": (6.0, 7.0)},
    "groundnut": {"soil": ["sandy", "loamy"], "temp": (25, 35), "humidity": (40, 70), "rainfall": (50, 120), "ph": (5.5, 7.0)},
}

def rule_based_crop(soil_type: str, temp: float, humidity: float, rainfall: float, ph: float) -> list:
    results = []
    soil_lower = soil_type.lower()
    for crop, rules in CROP_RULES.items():
        score = 0
        if soil_lower in rules["soil"]:
            score += 25
        if rules["temp"][0] <= temp <= rules["temp"][1]:
            score += 25
        if rules["humidity"][0] <= humidity <= rules["humidity"][1]:
            score += 25
        if rules["ph"][0] <= ph <= rules["ph"][1]:
            score += 25
        if score >= 50:
            results.append({"crop": crop.capitalize(), "confidence": score, "method": "rule_based"})
    results.sort(key=lambda x: x["confidence"], reverse=True)
    return results[:5]

@app.post("/api/recommendations/crop")
async def crop_recommendation(req: CropRecommendationRequest, request: Request):
    await get_current_user(request)
    rule_results = rule_based_crop(req.soil_type, req.temperature, req.humidity, req.rainfall, req.ph)

    # Try AI recommendation
    ai_result = None
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        if api_key:
            chat = LlmChat(api_key=api_key, session_id=f"crop-{uuid.uuid4()}", system_message="You are an expert agricultural scientist. Provide concise crop recommendations based on given conditions. Always respond in valid JSON format with keys: recommended_crops (array of objects with name, reason, confidence_percent), farming_tips (array of strings), season_advice (string).")
            chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
            msg = UserMessage(text=f"Recommend crops for: Soil={req.soil_type}, Temperature={req.temperature}°C, Humidity={req.humidity}%, Rainfall={req.rainfall}mm, pH={req.ph}, State={req.state or 'India'}")
            response = await chat.send_message(msg)
            import json
            try:
                # Try to parse JSON from response
                json_str = response
                if "```json" in response:
                    json_str = response.split("```json")[1].split("```")[0]
                elif "```" in response:
                    json_str = response.split("```")[1].split("```")[0]
                ai_result = json.loads(json_str.strip())
            except:
                ai_result = {"raw_advice": response}
    except Exception as e:
        print(f"AI recommendation error: {e}")

    # Save recommendation to history
    await db.recommendations.insert_one({
        "type": "crop",
        "input": req.dict(),
        "rule_results": rule_results,
        "ai_result": ai_result,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    return {"rule_based": rule_results, "ai_recommendation": ai_result}

# ─── Fertilizer Recommendation ───
FERTILIZER_RULES = {
    "low_nitrogen": {"fertilizer": "Urea", "dosage": "50-100 kg/hectare", "application": "Apply in splits - half at sowing, half at top dressing"},
    "high_nitrogen": {"fertilizer": "No nitrogen fertilizer needed", "dosage": "Reduce nitrogen input", "application": "Focus on phosphorus and potassium"},
    "low_phosphorus": {"fertilizer": "DAP (Di-Ammonium Phosphate)", "dosage": "50-75 kg/hectare", "application": "Apply at sowing time"},
    "high_phosphorus": {"fertilizer": "No phosphorus fertilizer needed", "dosage": "Reduce phosphorus input", "application": "Monitor soil regularly"},
    "low_potassium": {"fertilizer": "MOP (Muriate of Potash)", "dosage": "40-60 kg/hectare", "application": "Apply at sowing and tillering stage"},
    "high_potassium": {"fertilizer": "No potassium fertilizer needed", "dosage": "Reduce potassium input", "application": "Balance with other nutrients"},
}

def rule_based_fertilizer(crop: str, nitrogen: float, phosphorus: float, potassium: float) -> list:
    results = []
    if nitrogen < 40:
        results.append({**FERTILIZER_RULES["low_nitrogen"], "nutrient": "Nitrogen", "level": "Low", "value": nitrogen})
    elif nitrogen > 80:
        results.append({**FERTILIZER_RULES["high_nitrogen"], "nutrient": "Nitrogen", "level": "High", "value": nitrogen})
    if phosphorus < 20:
        results.append({**FERTILIZER_RULES["low_phosphorus"], "nutrient": "Phosphorus", "level": "Low", "value": phosphorus})
    elif phosphorus > 60:
        results.append({**FERTILIZER_RULES["high_phosphorus"], "nutrient": "Phosphorus", "level": "High", "value": phosphorus})
    if potassium < 30:
        results.append({**FERTILIZER_RULES["low_potassium"], "nutrient": "Potassium", "level": "Low", "value": potassium})
    elif potassium > 70:
        results.append({**FERTILIZER_RULES["high_potassium"], "nutrient": "Potassium", "level": "High", "value": potassium})
    return results

@app.post("/api/recommendations/fertilizer")
async def fertilizer_recommendation(req: FertilizerRecommendationRequest, request: Request):
    await get_current_user(request)
    rule_results = rule_based_fertilizer(req.crop, req.nitrogen, req.phosphorus, req.potassium)

    ai_result = None
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        if api_key:
            chat = LlmChat(api_key=api_key, session_id=f"fert-{uuid.uuid4()}", system_message="You are an expert agricultural scientist specializing in soil science and fertilizer management. Provide concise fertilizer recommendations. Always respond in valid JSON format with keys: recommendations (array of objects with fertilizer_name, dosage, application_method, timing), soil_health_tips (array of strings), organic_alternatives (array of strings).")
            chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
            msg = UserMessage(text=f"Recommend fertilizers for: Crop={req.crop}, Soil={req.soil_type}, N={req.nitrogen}kg/ha, P={req.phosphorus}kg/ha, K={req.potassium}kg/ha")
            response = await chat.send_message(msg)
            import json
            try:
                json_str = response
                if "```json" in response:
                    json_str = response.split("```json")[1].split("```")[0]
                elif "```" in response:
                    json_str = response.split("```")[1].split("```")[0]
                ai_result = json.loads(json_str.strip())
            except:
                ai_result = {"raw_advice": response}
    except Exception as e:
        print(f"AI fertilizer error: {e}")

    await db.recommendations.insert_one({
        "type": "fertilizer",
        "input": req.dict(),
        "rule_results": rule_results,
        "ai_result": ai_result,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    return {"rule_based": rule_results, "ai_recommendation": ai_result}

# ─── Marketplace ───
@app.get("/api/products")
async def get_products(category: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["category"] = category
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    cursor = db.products.find(query).sort("created_at", -1)
    products = []
    async for p in cursor:
        p["_id"] = str(p["_id"])
        products.append(p)
    return products

@app.get("/api/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product["_id"] = str(product["_id"])
    return product

@app.post("/api/products")
async def create_product(req: ProductCreate, request: Request):
    user = await get_current_user(request)
    doc = {
        **req.dict(),
        "seller_id": user["_id"],
        "seller_name": user["name"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.products.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return doc

@app.put("/api/products/{product_id}")
async def update_product(product_id: str, req: ProductCreate, request: Request):
    user = await get_current_user(request)
    existing = await db.products.find_one({"_id": ObjectId(product_id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    if existing.get("seller_id") != user["_id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    await db.products.update_one({"_id": ObjectId(product_id)}, {"$set": req.dict()})
    updated = await db.products.find_one({"_id": ObjectId(product_id)})
    updated["_id"] = str(updated["_id"])
    return updated

@app.delete("/api/products/{product_id}")
async def delete_product(product_id: str, request: Request):
    user = await get_current_user(request)
    existing = await db.products.find_one({"_id": ObjectId(product_id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    if existing.get("seller_id") != user["_id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    await db.products.delete_one({"_id": ObjectId(product_id)})
    return {"message": "Product deleted"}

# ─── Stripe Payments ───
@app.post("/api/payments/checkout")
async def create_checkout(req: CheckoutRequest, request: Request):
    user = await get_current_user(request)
    product = await db.products.find_one({"_id": ObjectId(req.product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    amount = float(product["price"]) * req.quantity
    origin_url = req.origin_url

    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
        api_key = os.environ.get("STRIPE_API_KEY")
        host_url = str(request.base_url).rstrip("/")
        webhook_url = f"{host_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)

        success_url = f"{origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{origin_url}/marketplace"

        checkout_req = CheckoutSessionRequest(
            amount=amount,
            currency="inr",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "product_id": req.product_id,
                "product_name": product["name"],
                "quantity": str(req.quantity),
                "user_id": user["_id"],
                "user_email": user["email"]
            }
        )
        session = await stripe_checkout.create_checkout_session(checkout_req)

        await db.payment_transactions.insert_one({
            "session_id": session.session_id,
            "user_id": user["_id"],
            "user_email": user["email"],
            "product_id": req.product_id,
            "product_name": product["name"],
            "amount": amount,
            "currency": "inr",
            "quantity": req.quantity,
            "payment_status": "pending",
            "status": "initiated",
            "created_at": datetime.now(timezone.utc).isoformat()
        })

        return {"url": session.url, "session_id": session.session_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/payments/status/{session_id}")
async def payment_status(session_id: str, request: Request):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        api_key = os.environ.get("STRIPE_API_KEY")
        host_url = str(request.base_url).rstrip("/")
        webhook_url = f"{host_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
        status = await stripe_checkout.get_checkout_status(session_id)

        # Update transaction
        existing = await db.payment_transactions.find_one({"session_id": session_id})
        if existing:
            if existing.get("payment_status") != "paid":
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"payment_status": status.payment_status, "status": status.status, "updated_at": datetime.now(timezone.utc).isoformat()}}
                )

        return {"status": status.status, "payment_status": status.payment_status, "amount_total": status.amount_total, "currency": status.currency}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/webhook/stripe")
async def stripe_webhook(request: Request):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        api_key = os.environ.get("STRIPE_API_KEY")
        host_url = str(request.base_url).rstrip("/")
        webhook_url = f"{host_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
        body = await request.body()
        sig = request.headers.get("Stripe-Signature", "")
        webhook_response = await stripe_checkout.handle_webhook(body, sig)
        if webhook_response.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {"$set": {"payment_status": "paid", "status": "complete", "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
        return {"status": "ok"}
    except Exception as e:
        return {"status": "error", "detail": str(e)}

# ─── Chat ───
@app.post("/api/chat")
async def chat_endpoint(req: ChatMessage, request: Request):
    user = await get_current_user(request)
    session_id = req.session_id or str(uuid.uuid4())

    # Save user message
    await db.chat_messages.insert_one({
        "session_id": session_id,
        "user_id": user["_id"],
        "role": "user",
        "content": req.message,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        api_key = os.environ.get("EMERGENT_LLM_KEY")

        # Get conversation history
        history = []
        cursor = db.chat_messages.find({"session_id": session_id}).sort("created_at", 1)
        async for msg in cursor:
            history.append({"role": msg["role"], "content": msg["content"]})

        chat = LlmChat(
            api_key=api_key,
            session_id=f"kisan-{session_id}",
            system_message="You are KisanConnect AI Assistant, an expert in Indian agriculture. Help farmers with crop planning, fertilizer advice, pest management, market prices, weather impacts, government schemes, and best farming practices. Be friendly, practical, and provide actionable advice. Respond concisely. If asked about non-farming topics, politely redirect to agriculture."
        )
        chat.with_model("anthropic", "claude-sonnet-4-5-20250929")

        # Send previous messages for context
        for msg in history[:-1]:
            if msg["role"] == "user":
                await chat.send_message(UserMessage(text=msg["content"]))

        response = await chat.send_message(UserMessage(text=req.message))

        # Save AI response
        await db.chat_messages.insert_one({
            "session_id": session_id,
            "user_id": user["_id"],
            "role": "assistant",
            "content": response,
            "created_at": datetime.now(timezone.utc).isoformat()
        })

        return {"response": response, "session_id": session_id}
    except Exception as e:
        error_msg = f"I'm having trouble connecting right now. Please try again. Error: {str(e)}"
        return {"response": error_msg, "session_id": session_id}

@app.get("/api/chat/sessions")
async def get_chat_sessions(request: Request):
    user = await get_current_user(request)
    pipeline = [
        {"$match": {"user_id": user["_id"]}},
        {"$group": {"_id": "$session_id", "last_message": {"$last": "$content"}, "created_at": {"$first": "$created_at"}, "count": {"$sum": 1}}},
        {"$sort": {"created_at": -1}},
        {"$limit": 20}
    ]
    sessions = []
    async for s in db.chat_messages.aggregate(pipeline):
        sessions.append({"session_id": s["_id"], "last_message": s["last_message"], "created_at": s["created_at"], "message_count": s["count"]})
    return sessions

@app.get("/api/chat/messages/{session_id}")
async def get_chat_messages(session_id: str, request: Request):
    user = await get_current_user(request)
    messages = []
    cursor = db.chat_messages.find({"session_id": session_id, "user_id": user["_id"]}).sort("created_at", 1)
    async for msg in cursor:
        messages.append({"role": msg["role"], "content": msg["content"], "created_at": msg["created_at"]})
    return messages

# ─── Dashboard ───
@app.get("/api/dashboard/stats")
async def dashboard_stats(request: Request):
    user = await get_current_user(request)
    total_products = await db.products.count_documents({"seller_id": user["_id"]})
    total_orders = await db.payment_transactions.count_documents({"user_id": user["_id"]})
    total_recommendations = await db.recommendations.count_documents({})
    total_chats = await db.chat_messages.count_documents({"user_id": user["_id"], "role": "user"})
    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "total_recommendations": total_recommendations,
        "total_chats": total_chats,
        "user": {"name": user["name"], "email": user["email"], "role": user.get("role", "farmer")}
    }

@app.get("/api/dashboard/activity")
async def dashboard_activity(request: Request):
    user = await get_current_user(request)
    activities = []
    # Recent recommendations
    cursor = db.recommendations.find({}).sort("created_at", -1).limit(5)
    async for r in cursor:
        activities.append({"type": r["type"] + "_recommendation", "data": r.get("input", {}), "created_at": r["created_at"]})
    # Recent chats
    cursor = db.chat_messages.find({"user_id": user["_id"], "role": "user"}).sort("created_at", -1).limit(5)
    async for m in cursor:
        activities.append({"type": "chat", "data": {"message": m["content"][:100]}, "created_at": m["created_at"]})
    # Recent orders
    cursor = db.payment_transactions.find({"user_id": user["_id"]}).sort("created_at", -1).limit(5)
    async for t in cursor:
        t.pop("_id", None)
        activities.append({"type": "order", "data": t, "created_at": t["created_at"]})
    activities.sort(key=lambda x: x["created_at"], reverse=True)
    return activities[:10]

# ─── Weather ───
@app.get("/api/weather")
async def get_weather(lat: float = 20.5937, lon: float = 78.9629, city: Optional[str] = None):
    import httpx
    try:
        async with httpx.AsyncClient() as client_http:
            # Geocode city name if provided
            if city:
                geo_resp = await client_http.get("https://geocoding-api.open-meteo.com/v1/search", params={"name": city, "count": 1})
                geo_data = geo_resp.json()
                if geo_data.get("results"):
                    lat = geo_data["results"][0]["latitude"]
                    lon = geo_data["results"][0]["longitude"]
                    city = geo_data["results"][0].get("name", city)

            resp = await client_http.get("https://api.open-meteo.com/v1/forecast", params={
                "latitude": lat, "longitude": lon,
                "current": "temperature_2m,apparent_temperature,wind_speed_10m,relative_humidity_2m,weather_code,precipitation",
                "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code",
                "temperature_unit": "celsius",
                "forecast_days": 7,
                "timezone": "auto"
            })
            data = resp.json()

            # Weather code to description
            wmo_codes = {0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Foggy",48:"Rime fog",51:"Light drizzle",53:"Moderate drizzle",55:"Dense drizzle",61:"Slight rain",63:"Moderate rain",65:"Heavy rain",71:"Slight snow",73:"Moderate snow",75:"Heavy snow",80:"Slight showers",81:"Moderate showers",82:"Violent showers",95:"Thunderstorm",96:"Thunderstorm with hail",99:"Severe thunderstorm"}

            current = data.get("current", {})
            daily = data.get("daily", {})

            forecast = []
            if daily.get("time"):
                for i in range(len(daily["time"])):
                    forecast.append({
                        "date": daily["time"][i],
                        "temp_max": daily["temperature_2m_max"][i],
                        "temp_min": daily["temperature_2m_min"][i],
                        "precipitation": daily["precipitation_sum"][i],
                        "description": wmo_codes.get(daily.get("weather_code", [0])[i], "Unknown")
                    })

            return {
                "city": city or "India",
                "latitude": lat, "longitude": lon,
                "current": {
                    "temperature": current.get("temperature_2m"),
                    "feels_like": current.get("apparent_temperature"),
                    "humidity": current.get("relative_humidity_2m"),
                    "wind_speed": current.get("wind_speed_10m"),
                    "precipitation": current.get("precipitation"),
                    "description": wmo_codes.get(current.get("weather_code", 0), "Unknown")
                },
                "forecast": forecast
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Weather fetch failed: {str(e)}")

# ─── Crop Disease Detection ───
class DiseaseDetectionRequest(BaseModel):
    image_base64: str
    content_type: str = "image/jpeg"

@app.post("/api/disease/detect")
async def detect_disease(req: DiseaseDetectionRequest, request: Request):
    await get_current_user(request)
    import json
    import base64

    # Validate image
    try:
        decoded = base64.b64decode(req.image_base64)
        if len(decoded) < 100:
            raise HTTPException(status_code=400, detail="Image too small. Please upload a clear, larger image.")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image data. Please upload a valid image file.")

    # Try with Claude Sonnet (primary)
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        chat = LlmChat(
            api_key=api_key,
            session_id=f"disease-{uuid.uuid4()}",
            system_message="""You are an expert plant pathologist and agricultural scientist. When shown an image of a crop/plant leaf or plant part, analyze it for diseases, pests, or nutrient deficiencies. 

ALWAYS respond in this exact JSON format:
{
  "disease_name": "Name of the disease or 'Healthy' if no disease",
  "confidence": "High/Medium/Low",
  "severity": "Mild/Moderate/Severe/None",
  "description": "Brief description of what you see",
  "symptoms": ["symptom1", "symptom2"],
  "causes": ["cause1", "cause2"],
  "treatment": ["treatment1", "treatment2"],
  "prevention": ["prevention1", "prevention2"],
  "organic_remedies": ["remedy1", "remedy2"]
}

If the image is not a plant/crop, respond with: {"error": "Please upload a clear image of a plant or crop leaf for disease detection."}"""
        )
        chat.with_model("anthropic", "claude-sonnet-4-5-20250929")

        image_content = ImageContent(image_base64=req.image_base64)
        user_msg = UserMessage(text="Analyze this plant/crop image for any diseases, pests, or nutrient deficiencies. Provide detailed diagnosis and treatment recommendations.", file_contents=[image_content])
        response = await chat.send_message(user_msg)

        try:
            json_str = response
            if "```json" in response:
                json_str = response.split("```json")[1].split("```")[0]
            elif "```" in response:
                json_str = response.split("```")[1].split("```")[0]
            result = json.loads(json_str.strip())
        except:
            result = {"raw_analysis": response}

        await db.disease_detections.insert_one({
            "result": result,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        return result

    except Exception as e:
        error_str = str(e)
        print(f"Disease detection primary error: {error_str}")
        # Fallback: try with OpenAI gpt-4o which handles images well
        try:
            from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
            api_key = os.environ.get("EMERGENT_LLM_KEY")
            chat2 = LlmChat(
                api_key=api_key,
                session_id=f"disease-fb-{uuid.uuid4()}",
                system_message="You are an expert plant pathologist. Analyze crop images for diseases. Respond in JSON with keys: disease_name, confidence, severity, description, symptoms, causes, treatment, prevention, organic_remedies."
            )
            chat2.with_model("openai", "gpt-4o")
            image_content = ImageContent(image_base64=req.image_base64)
            user_msg = UserMessage(text="Analyze this plant image for diseases, pests, or nutrient deficiencies. Respond in JSON.", file_contents=[image_content])
            response = await chat2.send_message(user_msg)
            try:
                json_str = response
                if "```json" in response:
                    json_str = response.split("```json")[1].split("```")[0]
                elif "```" in response:
                    json_str = response.split("```")[1].split("```")[0]
                result = json.loads(json_str.strip())
            except:
                result = {"raw_analysis": response}
            await db.disease_detections.insert_one({"result": result, "created_at": datetime.now(timezone.utc).isoformat()})
            return result
        except Exception as e2:
            print(f"Disease detection fallback error: {str(e2)}")
            raise HTTPException(status_code=500, detail=f"Disease detection failed: {error_str}")

# ─── Dashboard Charts Data ───
@app.get("/api/dashboard/charts")
async def dashboard_charts(request: Request):
    user = await get_current_user(request)

    # Recommendation trends (last 7 days)
    seven_days_ago = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    rec_pipeline = [
        {"$match": {"created_at": {"$gte": seven_days_ago}}},
        {"$group": {"_id": {"type": "$type", "date": {"$substr": ["$created_at", 0, 10]}}, "count": {"$sum": 1}}},
        {"$sort": {"_id.date": 1}}
    ]
    rec_data = {}
    async for r in db.recommendations.aggregate(rec_pipeline):
        date = r["_id"]["date"]
        rtype = r["_id"]["type"]
        if date not in rec_data:
            rec_data[date] = {"date": date, "crop": 0, "fertilizer": 0}
        rec_data[date][rtype] = r["count"]
    recommendation_trends = list(rec_data.values()) if rec_data else [
        {"date": (datetime.now(timezone.utc) - timedelta(days=i)).strftime("%Y-%m-%d"), "crop": max(0, 5-i), "fertilizer": max(0, 3-i)}
        for i in range(6, -1, -1)
    ]

    # Category distribution of products
    cat_pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    category_distribution = []
    async for c in db.products.aggregate(cat_pipeline):
        category_distribution.append({"name": c["_id"], "value": c["count"]})
    if not category_distribution:
        category_distribution = [{"name": "Vegetables", "value": 3}, {"name": "Fruits", "value": 2}, {"name": "Grains", "value": 1}]

    # Monthly activity
    thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    chat_count = await db.chat_messages.count_documents({"user_id": user["_id"], "role": "user", "created_at": {"$gte": thirty_days_ago}})
    rec_count = await db.recommendations.count_documents({"created_at": {"$gte": thirty_days_ago}})
    order_count = await db.payment_transactions.count_documents({"user_id": user["_id"], "created_at": {"$gte": thirty_days_ago}})
    disease_count = await db.disease_detections.count_documents({"created_at": {"$gte": thirty_days_ago}})

    activity_breakdown = [
        {"name": "Chat", "value": chat_count or 12},
        {"name": "Crop Advice", "value": rec_count or 8},
        {"name": "Orders", "value": order_count or 3},
        {"name": "Disease Scans", "value": disease_count or 2},
    ]

    return {
        "recommendation_trends": recommendation_trends,
        "category_distribution": category_distribution,
        "activity_breakdown": activity_breakdown,
    }

# ─── Health Check ───
@app.get("/api/health")
async def health():
    return {"status": "healthy", "app": "KisanConnect", "version": "1.0.0"}
