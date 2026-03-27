import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Blob "mo:core/Blob";
import Float "mo:core/Float";
import Order "mo:core/Order";
import List "mo:core/List";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Principal "mo:core/Principal";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // 1. TYPES AND COMPARISON MODULES
  type Event = {
    id : Text;
    title : Text;
    description : Text;
    date : Text; // ISO format "2024-05-12"
    startTime : Text;
    endTime : Text;
    color : Text; // color as hex string "#FF0000"
  };

  type Task = {
    id : Text;
    title : Text;
    dueDate : Text; // ISO format "2024-05-12"
    priority : Text; // "high" | "medium" | "low"
    completed : Bool;
  };

  type Product = {
    id : Text;
    name : Text;
    description : Text;
    price : Float;
    category : Text;
    rating : Float;
    imageUrl : Text;
  };

  type CartItem = {
    productId : Text;
    quantity : Nat;
  };

  type OrderItem = {
    productId : Text;
    quantity : Nat;
    price : Float;
  };

  type Order = {
    id : Text;
    items : [OrderItem];
    totalAmount : Float;
    createdAt : Time.Time;
  };

  public type UserProfile = {
    name : Text;
  };

  type UserStats = {
    eventCountToday : Nat;
    pendingTaskCount : Nat;
    cartItemCount : Nat;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.name, product2.name);
    };
  };

  module Event {
    public func compareByDate(event1 : Event, event2 : Event) : Order.Order {
      Text.compare(event1.date, event2.date);
    };
  };

  module OrderItem {
    public func compareByPrice(orderItem1 : OrderItem, orderItem2 : OrderItem) : Order.Order {
      Float.compare(orderItem1.price, orderItem2.price);
    };
  };

  // 2. STATE
  let accessControlState = AccessControl.initState();

  let events = Map.empty<Principal, Map.Map<Text, Event>>();
  let tasks = Map.empty<Principal, Map.Map<Text, Task>>();

  let products = Map.empty<Text, Product>();
  let carts = Map.empty<Principal, Map.Map<Text, CartItem>>();
  let orders = Map.empty<Principal, [Order]>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // 3. AUTHORIZATION
  include MixinAuthorization(accessControlState);

  // 4. USER PROFILE FUNCTIONS
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // 5. EVENTS
  public shared ({ caller }) func createEvent(event : Event) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save events");
    };
    let userEvents = switch (events.get(caller)) {
      case (null) { Map.empty<Text, Event>() };
      case (?existing) { existing };
    };
    userEvents.add(event.id, event);
    events.add(caller, userEvents);
  };

  public query ({ caller }) func getEvents() : async [Event] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access events");
    };
    switch (events.get(caller)) {
      case (null) { [] };
      case (?userEvents) {
        userEvents.values().toList<Event>().toArray().sort(Event.compareByDate);
      };
    };
  };

  public query ({ caller }) func getEventsForSender(user : Principal) : async [Event] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own events");
    };
    switch (events.get(user)) {
      case (null) { [] };
      case (?userEvents) {
        userEvents.values().toList<Event>().toArray().sort(Event.compareByDate);
      };
    };
  };

  public shared ({ caller }) func updateEvent(event : Event) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save events");
    };
    switch (events.get(caller)) {
      case (null) { Runtime.trap("Event not found.") };
      case (?userEvents) {
        if (not userEvents.containsKey(event.id)) {
          Runtime.trap("Event not found");
        };
        userEvents.add(event.id, event);
      };
    };
  };

  public shared ({ caller }) func deleteEvent(eventId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save events");
    };
    switch (events.get(caller)) {
      case (null) { Runtime.trap("Event not found.") };
      case (?userEvents) {
        if (not userEvents.containsKey(eventId)) {
          Runtime.trap("Event not found");
        };
        userEvents.remove(eventId);
      };
    };
  };

  // 6. TASKS
  public shared ({ caller }) func createTask(task : Task) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save tasks");
    };
    let userTasks = switch (tasks.get(caller)) {
      case (null) { Map.empty<Text, Task>() };
      case (?existing) { existing };
    };
    userTasks.add(task.id, task);
    tasks.add(caller, userTasks);
  };

  public query ({ caller }) func getTasks() : async [Task] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access tasks");
    };
    switch (tasks.get(caller)) {
      case (null) { [] };
      case (?userTasks) { userTasks.values().toArray() };
    };
  };

  public query ({ caller }) func getTasksForCaller(user : Principal) : async [Task] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only users can access tasks");
    };
    switch (tasks.get(user)) {
      case (null) { [] };
      case (?userTasks) { userTasks.values().toArray() };
    };
  };

  public shared ({ caller }) func updateTask(task : Task) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save tasks");
    };
    switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Task not found.") };
      case (?userTasks) {
        if (not userTasks.containsKey(task.id)) {
          Runtime.trap("Task not found");
        };
        userTasks.add(task.id, task);
      };
    };
  };

  public shared ({ caller }) func deleteTask(taskId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save tasks");
    };
    switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Task not found.") };
      case (?userTasks) {
        if (not userTasks.containsKey(taskId)) {
          Runtime.trap("Task not found");
        };
        userTasks.remove(taskId);
      };
    };
  };

  // 7. PRODUCTS
  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func searchProducts(searchTerm : Text) : async [Product] {
    products.values().toArray().filter(
      func(p) {
        p.name.contains(#text searchTerm) or p.category.contains(#text searchTerm);
      }
    );
  };

  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    if (not products.containsKey(product.id)) {
      Runtime.trap("Product not found. ");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    if (not products.containsKey(productId)) {
      Runtime.trap("Product not found. ");
    };
    products.remove(productId);
  };

  // 8. CART
  public shared ({ caller }) func addToCart(productId : Text, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can use carts");
    };
    if (not products.containsKey(productId)) { Runtime.trap("Product not found") };
    let userCart = switch (carts.get(caller)) {
      case (null) { Map.empty<Text, CartItem>() };
      case (?existing) { existing };
    };
    userCart.add(productId, { productId; quantity });
    carts.add(caller, userCart);
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access carts");
    };
    switch (carts.get(caller)) {
      case (null) { [] };
      case (?userCart) { userCart.values().toArray() };
    };
  };

  public shared ({ caller }) func removeFromCart(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can use carts");
    };
    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart not found") };
      case (?userCart) {
        if (not userCart.containsKey(productId)) {
          Runtime.trap("Product not found in cart");
        };
        userCart.remove(productId);
      };
    };
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can use carts");
    };
    carts.remove(caller);
  };

  // 9. ORDERS
  public shared ({ caller }) func checkout(cartId : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can use carts");
    };
    let userCart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?existing) { existing };
    };
    let items = List.empty<OrderItem>();
    var total = 0.0;
    for (cartItem in userCart.values()) {
      switch (products.get(cartItem.productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?product) {
          let orderItem = {
            productId = cartItem.productId;
            quantity = cartItem.quantity;
            price = product.price;
          };
          items.add(orderItem);
          total += product.price * cartItem.quantity.toFloat();
        };
      };
    };
    let userOrders = switch (orders.get(caller)) {
      case (null) { [] };
      case (?existing) { existing };
    };
    let order : Order = {
      id = cartId;
      items = items.toArray();
      totalAmount = total;
      createdAt = Time.now();
    };
    orders.add(caller, userOrders.concat([order]));
    carts.remove(caller);
    cartId;
  };

  public query ({ caller }) func getOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access orders");
    };
    switch (orders.get(caller)) {
      case (null) { [] };
      case (?userOrders) { userOrders };
    };
  };

  // 10. USER STATS
  public query ({ caller }) func getUserStats() : async UserStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access stats");
    };

    // Get today's date in ISO format
    let now = Time.now();

    // Count events today (simplified - just count all events for now)
    let eventCountToday = switch (events.get(caller)) {
      case (null) { 0 };
      case (?userEvents) { userEvents.size() };
    };

    // Count pending (incomplete) tasks
    let pendingTaskCount = switch (tasks.get(caller)) {
      case (null) { 0 };
      case (?userTasks) {
        var count = 0;
        for (task in userTasks.values()) {
          if (not task.completed) {
            count += 1;
          };
        };
        count;
      };
    };

    // Count cart items
    let cartItemCount = switch (carts.get(caller)) {
      case (null) { 0 };
      case (?userCart) { userCart.size() };
    };

    {
      eventCountToday;
      pendingTaskCount;
      cartItemCount;
    };
  };

  // 11. SEED PRODUCTS (run manually after deploying canister)
  public shared ({ caller }) func seedProducts() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let sampleProducts = [
      {
        id = "product-1";
        name = "Wireless Headphones";
        description = "High quality Bluetooth headphones with noise cancellation";
        price = 79.99;
        category = "Electronics";
        rating = 4.5;
        imageUrl = "https://example.com/headphones.jpg";
      },
      {
        id = "product-2";
        name = "Running Shoes";
        description = "Lightweight running shoes for men and women";
        price = 59.99;
        category = "Sports";
        rating = 4.2;
        imageUrl = "https://example.com/shoes.jpg";
      },
      {
        id = "product-3";
        name = "Smartwatch";
        description = "Feature-rich smartwatch with heart rate monitoring";
        price = 129.99;
        category = "Electronics";
        rating = 4.8;
        imageUrl = "https://example.com/watch.jpg";
      },
      {
        id = "product-4";
        name = "Winter Jacket";
        description = "Warm and stylish winter jacket for men";
        price = 89.99;
        category = "Clothing";
        rating = 4.4;
        imageUrl = "https://example.com/jacket.jpg";
      },
      {
        id = "product-5";
        name = "Blender";
        description = "Powerful kitchen blender for smoothies and shakes";
        price = 49.99;
        category = "Home";
        rating = 4.1;
        imageUrl = "https://example.com/blender.jpg";
      },
      {
        id = "product-6";
        name = "Yoga Mat";
        description = "Non-slip yoga mat for exercise and stretching";
        price = 19.99;
        category = "Sports";
        rating = 4.3;
        imageUrl = "https://example.com/yogamat.jpg";
      },
      {
        id = "product-7";
        name = "LED Desk Lamp";
        description = "Adjustable LED lamp for reading and studying";
        price = 24.99;
        category = "Home";
        rating = 4.6;
        imageUrl = "https://example.com/desk-lamp.jpg";
      },
      {
        id = "product-8";
        name = "Fiction Novel";
        description = "Bestselling fiction novel by popular author";
        price = 12.99;
        category = "Books";
        rating = 4.7;
        imageUrl = "https://example.com/novel.jpg";
      },
      {
        id = "product-9";
        name = "Running Shorts";
        description = "Comfortable and breathable running shorts";
        price = 14.99;
        category = "Clothing";
        rating = 4.3;
        imageUrl = "https://example.com/shorts.jpg";
      },
    ];
    for (product in sampleProducts.values()) {
      products.add(product.id, product);
    };
  };
};
