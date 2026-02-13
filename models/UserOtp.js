module.exports = (sequelize, DataTypes) => {
  const UserOtp = sequelize.define(
    "user_otp",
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
      otp_code: {
        type: DataTypes.STRING(10),
        allowNull: false
      },
      type: {
        type: DataTypes.ENUM("email_verification", "password_reset"),
        allowNull: false
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      is_used: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      }
    },
    {
      tableName: "user_otps",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false   // 🔥 important if updated_at does not exist
    }
  );

  return UserOtp;
};
