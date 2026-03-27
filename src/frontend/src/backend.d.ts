import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    name: string;
}
export type Time = bigint;
export interface OrderItem {
    productId: string;
    quantity: bigint;
    price: number;
}
export interface Task {
    id: string;
    title: string;
    completed: boolean;
    dueDate: string;
    priority: string;
}
export interface Event {
    id: string;
    startTime: string;
    title: string;
    endTime: string;
    date: string;
    color: string;
    description: string;
}
export interface CartItem {
    productId: string;
    quantity: bigint;
}
export interface Order {
    id: string;
    createdAt: Time;
    totalAmount: number;
    items: Array<OrderItem>;
}
export interface Product {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    category: string;
    rating: number;
    price: number;
}
export interface UserStats {
    cartItemCount: bigint;
    eventCountToday: bigint;
    pendingTaskCount: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<void>;
    addToCart(productId: string, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkout(cartId: string): Promise<string>;
    clearCart(): Promise<void>;
    createEvent(event: Event): Promise<void>;
    createTask(task: Task): Promise<void>;
    deleteEvent(eventId: string): Promise<void>;
    deleteProduct(productId: string): Promise<void>;
    deleteTask(taskId: string): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getEvents(): Promise<Array<Event>>;
    getEventsForSender(user: Principal): Promise<Array<Event>>;
    getOrders(): Promise<Array<Order>>;
    getTasks(): Promise<Array<Task>>;
    getTasksForCaller(user: Principal): Promise<Array<Task>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserStats(): Promise<UserStats>;
    isCallerAdmin(): Promise<boolean>;
    removeFromCart(productId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(searchTerm: string): Promise<Array<Product>>;
    seedProducts(): Promise<void>;
    updateEvent(event: Event): Promise<void>;
    updateProduct(product: Product): Promise<void>;
    updateTask(task: Task): Promise<void>;
}
