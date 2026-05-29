from pydantic import BaseModel, ConfigDict
from typing import List, Optional

# --- MENU ITEM SCHEMAS ---
class MenuItemBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    image: Optional[str] = None

class MenuItemCreate(MenuItemBase):
    pass

class MenuItemRead(MenuItemBase):
    id: int
    restaurant_id: int

    model_config = ConfigDict(from_attributes=True)


# --- RESTAURANT SCHEMAS ---
class RestaurantBase(BaseModel):
    name: str
    cuisine: str
    image: Optional[str] = None
    rating: float = 4.5
    reviews: int = 0
    delivery_time: str = "20-30 min"
    delivery_fee: float = 0.0
    featured: bool = False

class RestaurantCreate(RestaurantBase):
    pass

class RestaurantRead(RestaurantBase):
    id: int

    model_config = ConfigDict(from_attributes=True)

# Schema representing a restaurant with its nested items
class RestaurantDetailRead(RestaurantRead):
    menu_items: List[MenuItemRead] = []

    model_config = ConfigDict(from_attributes=True)


# --- ORDER SCHEMAS ---
class OrderItemBase(BaseModel):
    menu_item_id: int
    name: str
    price: float
    quantity: int

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemRead(OrderItemBase):
    id: int
    order_id: int

    model_config = ConfigDict(from_attributes=True)


class OrderBase(BaseModel):
    customer_name: str
    customer_email: str
    address: str
    subtotal: float
    delivery_fee: float
    tax: float
    grand_total: float
    coupon: Optional[str] = None

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

class OrderRead(OrderBase):
    id: int
    status: str
    items: List[OrderItemRead] = []

    model_config = ConfigDict(from_attributes=True)


class OrderStatusUpdate(BaseModel):
    status: str


# --- AUTH & USER SCHEMAS ---
class UserCreate(BaseModel):
    fullName: str
    email: str
    password: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserRead(BaseModel):
    id: int
    fullName: str
    email: str
    role: str

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserRead

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None



