
1: 'use strict';
2: 
3: const mongoose = require('mongoose');
4: 
5: const UserSchema = new mongoose.Schema({
6:   email: {
7:     type: String,
8:     required: true,
9:     unique: true,
10:     lowercase: true,
11:     trim: true
12:   },
13:   password: {
14:     type: String,
15:     required: true
16:   },
17:   role: {
18:     type: String,
19:     enum: ['user', 'premium', 'admin', 'super admin'],
20:     default: 'user'
21:   },
22:   firstName: {
23:     type: String,
24:     trim: true
25:   },
26:   lastName: {
27:     type: String,
28:     trim: true
29:   },
30:   isVerified: {
31:     type: Boolean,
32:     default: false
33:   },
34:   otp: String,
35:   otpExpiry: Date,
36:   refreshToken: String,
37:   createdAt: {
38:     type: Date,
39:     default: Date.now
40:   },
41:   updatedAt: {
42:     type: Date,
43:     default: Date.now
44:   },
45:   lastLogin: {
46:     type: Date
47:   }
48: });
49: 
50: UserSchema.pre('save', function (next) {
51:   this.updatedAt = new Date();
52:   next();
53: });
54: 
55: module.exports = mongoose.model('User', UserSchema);

(End of file - total 55 lines)
