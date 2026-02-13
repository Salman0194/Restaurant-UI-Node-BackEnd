module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "user",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },

      first_name: {
        type: DataTypes.STRING(100),
        allowNull: false
      },

      last_name: {
        type: DataTypes.STRING(100),
        allowNull: true
      },

      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: true
      },

      address: {
        type: DataTypes.TEXT,
        allowNull: true
      },

      photo: {
        type: DataTypes.STRING(255),
        allowNull: true
      },

      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
      },

      // ✅ MATCHES ENUM('admin','user')
      role: {
        type: DataTypes.ENUM("admin", "user"),
        allowNull: false,
        defaultValue: "user"
      },

      is_email_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      }
    },
    {
      tableName: "users",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  );

  return User;
};
