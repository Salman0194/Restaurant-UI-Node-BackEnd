const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const db = {};

// =======================
// 1️⃣ Initialize ALL models
// =======================

db.User = require("./User")(sequelize, DataTypes);
db.Category = require("./Category")(sequelize, DataTypes);
db.MenuItem = require("./MenuItem")(sequelize, DataTypes);
db.Order = require("./Order")(sequelize, DataTypes);
db.OrderItem = require("./OrderItem")(sequelize, DataTypes);
db.UserOtp = require("./UserOtp")(sequelize, DataTypes); // ✅ Added
db.PasswordHistory = require("./PasswordHistory")(sequelize, DataTypes);


// =======================
// 2️⃣ Define Associations
// =======================

// Category → MenuItem (One-to-Many)
db.Category.hasMany(db.MenuItem, {
  foreignKey: "category_id",
  as: "menuItems"
});

db.MenuItem.belongsTo(db.Category, {
  foreignKey: "category_id",
  as: "category"
});


// User → Order (One-to-Many)
db.User.hasMany(db.Order, {
  foreignKey: "user_id",
  as: "orders"
});

db.Order.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user"
});


// Order → OrderItem (One-to-Many)
db.Order.hasMany(db.OrderItem, {
  foreignKey: "order_id",
  as: "items",
  onDelete: "CASCADE"
});

db.OrderItem.belongsTo(db.Order, {
  foreignKey: "order_id",
  as: "order"
});


// MenuItem → OrderItem (One-to-Many)
db.MenuItem.hasMany(db.OrderItem, {
  foreignKey: "menu_item_id",
  as: "orderItems"
});

db.OrderItem.belongsTo(db.MenuItem, {
  foreignKey: "menu_item_id",
  as: "menuItem"
});


// ✅ User → UserOtp (One-to-Many)
db.User.hasMany(db.UserOtp, {
  foreignKey: "user_id",
  as: "otps",
  onDelete: "CASCADE"
});

db.UserOtp.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user"
});

db.User.hasMany(db.PasswordHistory, {
  foreignKey: "user_id",
  as: "passwordHistory",
  onDelete: "CASCADE"
});

db.PasswordHistory.belongsTo(db.User, {
  foreignKey: "user_id",
  as: "user"
});


// =======================
// 3️⃣ Attach Sequelize
// =======================

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
