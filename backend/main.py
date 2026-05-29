from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import jwt
import datetime
import bcrypt

import models
import schemas
import crud
from database import engine, get_db

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Security

SECRET_KEY = "biterush_super_secret_key_12345"

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def require_role(role: str):
    def dependency(payload: dict = Depends(get_current_user)):
        if payload.get("role") != role:
            raise HTTPException(status_code=403, detail=f"Forbidden: Requires {role} role")
        return payload
    return dependency


# Initialize database schemas automatically on startup
models.Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="BiteRush Backend Platforms",
    description="Full-stack FastAPI and MySQL/SQLite support backend for the food delivery application.",
    version="1.0.0"
)

# Configure CORS Middleware so our Vite frontend (port 5173) can fetch safely
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the BiteRush API! Access endpoints at /api/restaurants"}

@app.post("/api/register", status_code=201)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    created = crud.create_user(db=db, user=user)
    return {
        "detail": "User registered successfully!",
        "user": {
            "fullName": created.fullName,
            "email": created.email,
            "role": created.role
        }
    }

@app.post("/api/login", response_model=schemas.Token)
def login_user(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=payload.email)
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not bcrypt.checkpw(payload.password.encode("utf-8"), db_user.password_hash.encode("utf-8")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    payload_jwt = {
        "sub": db_user.email,
        "role": db_user.role,
        "userName": db_user.fullName,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }
    token = jwt.encode(payload_jwt, SECRET_KEY, algorithm="HS256")
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": db_user.id,
            "fullName": db_user.fullName,
            "email": db_user.email,
            "role": db_user.role
        }
    }


# 1. GET List of Restaurants
@app.get("/api/restaurants", response_model=List[schemas.RestaurantRead])
def read_restaurants(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    restaurants = crud.get_restaurants(db, skip=skip, limit=limit)
    return restaurants

# 2. GET Single Restaurant Info
@app.get("/api/restaurants/{restaurant_id}", response_model=schemas.RestaurantRead)
def read_restaurant(restaurant_id: int, db: Session = Depends(get_db)):
    db_restaurant = crud.get_restaurant(db, restaurant_id=restaurant_id)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant profile not found")
    return db_restaurant

# 3. GET Specific Menu Items for a Restaurant
@app.get("/api/restaurants/{restaurant_id}/menu", response_model=List[schemas.MenuItemRead])
def read_restaurant_menu(restaurant_id: int, db: Session = Depends(get_db)):
    db_restaurant = crud.get_restaurant(db, restaurant_id=restaurant_id)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant profile not found")
    menu_items = crud.get_menu_items_by_restaurant(db, restaurant_id=restaurant_id)
    return menu_items


# 4. POST Create Customer Order
@app.post("/api/orders", response_model=schemas.OrderRead, status_code=201)
def place_order(order: schemas.OrderCreate, db: Session = Depends(get_db), current_user: dict = Depends(require_role("customer"))):
    return crud.create_order(db=db, order=order)


# 5. POST Add Restaurant Menu Item
@app.post("/api/restaurants/{restaurant_id}/menu", response_model=schemas.MenuItemRead, status_code=201)
def add_menu_item(restaurant_id: int, item: schemas.MenuItemCreate, db: Session = Depends(get_db), current_user: dict = Depends(require_role("restaurant"))):
    db_restaurant = crud.get_restaurant(db, restaurant_id=restaurant_id)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant profile not found")
    return crud.create_menu_item(db=db, item=item, restaurant_id=restaurant_id)


# 6. PUT Edit Menu Item
@app.put("/api/menu/{item_id}", response_model=schemas.MenuItemRead)
def edit_menu_item(item_id: int, item_update: schemas.MenuItemCreate, db: Session = Depends(get_db), current_user: dict = Depends(require_role("restaurant"))):
    db_item = crud.update_menu_item(db=db, item_id=item_id, item_update=item_update)
    if db_item is None:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return db_item


# 7. DELETE Remove Menu Item
@app.delete("/api/menu/{item_id}")
def delete_menu_item(item_id: int, db: Session = Depends(get_db), current_user: dict = Depends(require_role("restaurant"))):
    success = crud.delete_menu_item(db=db, item_id=item_id)
    if not success:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return {"id": item_id, "detail": "Menu item deleted successfully"}


# 8. GET Restaurant Specific Orders
@app.get("/api/restaurants/{restaurant_id}/orders", response_model=List[schemas.OrderRead])
def read_restaurant_orders(restaurant_id: int, status: str = None, db: Session = Depends(get_db), current_user: dict = Depends(require_role("restaurant"))):
    db_restaurant = crud.get_restaurant(db, restaurant_id=restaurant_id)
    if db_restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant profile not found")
    orders = crud.get_restaurant_orders(db, restaurant_id=restaurant_id, status=status)
    return orders


# 9. PUT Update Order Status
@app.put("/api/orders/{order_id}/status", response_model=schemas.OrderRead)
def update_order_status(order_id: int, status_update: schemas.OrderStatusUpdate, db: Session = Depends(get_db), current_user: dict = Depends(require_role("restaurant"))):
    db_order = crud.update_order_status(db, order_id=order_id, status=status_update.status)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return db_order


# 10. GET Single Order Details
@app.get("/api/orders/{order_id}", response_model=schemas.OrderRead)
def read_order(order_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_order = crud.get_order(db, order_id=order_id)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return db_order


