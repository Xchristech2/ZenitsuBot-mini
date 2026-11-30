
'use strict';

// MongoDB configuration
require('dotenv').config();

module.exports = {
  PORT: Number(process.env.PORT || 3000),

  MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://chrisramond25000_db_user:PUT_NEW_PASSWORD_HERE@cluster0.lmxpipy.mongodb.net/',

  MONGODB_DB: process.env.MONGODB_DB || 'moon_whatsapp',

  ADMIN_TOKEN: process.env.ADMIN_TOKEN || 'PUT_NEW_ADMIN_TOKEN_HERE'
};
