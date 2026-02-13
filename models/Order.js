module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define(
    "order",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },

      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },

      total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },

      status: {
        type: DataTypes.ENUM(
          "PENDING",
          "CONFIRMED",
          "CANCELLED",
          "DELIVERED"
        ),
        defaultValue: "PENDING"
      },

      payment_status: {
        type: DataTypes.ENUM("UNPAID", "PAID", "FAILED"),
        defaultValue: "UNPAID"
      }
    },
    {
      tableName: "orders",
      underscored: true,
      timestamps: true
    }
  );

  Order.associate = (models) => {
    Order.hasMany(models.OrderItem, {
      foreignKey: "order_id",
      as: "items"
    });

    Order.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user"
    });
  };

  return Order;
};
