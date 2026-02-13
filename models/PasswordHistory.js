module.exports = (sequelize, DataTypes) => {
  const PasswordHistory = sequelize.define(
    "PasswordHistory",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      old_password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      changed_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    },
    {
      tableName: "password_history",
      timestamps: false
    }
  );

  return PasswordHistory;
};
