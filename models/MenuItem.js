// models/MenuItem.js
module.exports = (sequelize, DataTypes) => {
  const MenuItem = sequelize.define(
    "menu_item",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },

      name: {
        type: DataTypes.STRING(150),
        allowNull: false
      },

      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },

      // ✅ FIX: expose camelCase to frontend
      imageUrl: {
        type: DataTypes.STRING(255),
        field: "image_url",
        allowNull: true
      },

      category_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      tableName: "menu_items",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  );

  MenuItem.associate = (models) => {
    MenuItem.belongsTo(models.Category, {
      foreignKey: "category_id",
      as: "category"
    });
  };

  return MenuItem;
};
