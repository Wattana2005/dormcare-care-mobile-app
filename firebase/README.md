# Firebase setup for DORMCARE

แอปใช้ Firebase Authentication สำหรับบัญชีผู้ใช้ และ Cloud Firestore สำหรับข้อมูลห้องกับงานจัดการหอพัก โครงการ Firebase ที่ผูกไว้ใน `.firebaserc` คือ `project-1301-6ca19` ซึ่งเป็นโปรเจกต์เดิมที่มี collection `rooms` อยู่แล้ว

## Collections

### `rooms/{roomId}`

```text
roomNumber: string
floor: number
roomType: string
price: number
status: "ว่าง" | "มีผู้เช่า"
createdAt: timestamp
updatedAt: timestamp
```

### `users/{uid}`

```text
email: string
displayName: string
phone: string
role: "tenant" | "admin"
createdAt: timestamp
```

ผู้ดูแลสร้างบัญชีผู้เช่าจากหน้า **ข้อมูลผู้เช่า** ในแอป โดยกำหนดรหัสผ่านเริ่มต้นให้ ระบบสร้างบัญชี Firebase Authentication และ `users/{uid}` ให้อัตโนมัติ แอปไม่มีหน้าสมัครสาธารณะ ส่วนบัญชี admin ตั้งค่าจาก Firebase Console

### `tenants/{tenantId}`

```text
name: string
email: string
phone: string
createdAt: timestamp
updatedAt: timestamp
```

ระบบสร้างเอกสารผู้เช่าใน `tenants/{uid}` พร้อมบัญชี โดยใช้อีเมลเดียวกันเพื่อให้พอร์ทัลแสดงข้อมูลของคนนั้น

### `contracts/{contractId}`

```text
tenantEmail: string
roomNumber: string
startDate: string (YYYY-MM-DD)
endDate: string (YYYY-MM-DD)
monthlyRent: number
status: string
createdAt: timestamp
updatedAt: timestamp
```

### `bills/{billId}`

```text
tenantEmail: string
period: string (YYYY-MM)
rent: number
water: number
electricity: number
otherExpenses: number
total: number
dueDate: string (YYYY-MM-DD)
status: "ค้างชำระ" | "ชำระแล้ว"
createdAt: timestamp
updatedAt: timestamp
paidAt: timestamp (optional)
```

ยอดรวมบิลคำนวณจากค่าเช่า ค่าน้ำ ค่าไฟ และค่าใช้จ่ายอื่น ๆ

### `complaints/{complaintId}`

```text
tenantEmail: string
roomNumber: string
title: string
description: string
status: "รอดำเนินการ" | "กำลังดำเนินการ" | "เสร็จแล้ว"
createdAt: timestamp
updatedAt: timestamp
```

## ตั้งค่า Firebase

1. ใช้ Firebase Project เดิมที่มีข้อมูลห้องพักอยู่แล้ว ห้ามสร้างฐานข้อมูลใหม่ทับข้อมูลเดิม
2. เปิด Authentication > Sign-in method > Email/Password
3. เพิ่ม Firebase Web App แล้วนำค่าจาก Firebase Console ใส่ `mobile/.env` ตามชื่อใน `mobile/.env.example`
4. คัดลอก `mobile/.env.example` เป็น `mobile/.env` แล้วแทนค่าตัวอย่างด้วย Firebase Web App Config ของโปรเจกต์นี้
5. สำหรับบัญชี admin ให้เปิด **Authentication > Users > Add user** เพื่อสร้างบัญชี จากนั้นคัดลอก UID แล้วสร้าง `users/{uid}` ใน Firestore โดยกำหนด `role` เป็น `admin`
6. Publish Rules จาก Firebase Console > Firestore Database > Rules โดยคัดลอกเนื้อหาใน `firestore.rules` แล้วกด **Publish** หรือ deploy จากโฟลเดอร์หลักด้วย `firebase deploy --only firestore:rules` หากติดตั้ง Firebase CLI และเข้าสู่ระบบไว้แล้ว
7. ล็อกอินแอปด้วยบัญชี admin แล้วไปหน้า **ผู้เช่า > เพิ่มผู้เช่า** กรอกชื่อ อีเมล เบอร์โทร และรหัสผ่านเริ่มต้น ระบบสร้างบัญชีให้ทันที แจ้งอีเมลและรหัสผ่านแก่ผู้เช่าเพื่อให้ล็อกอิน

อย่ากดสร้างฐานข้อมูลใหม่หรือเปลี่ยน collection `rooms` ที่มีอยู่แล้ว การเผยแพร่ Rules จะเปลี่ยนเฉพาะสิทธิ์เข้าถึงข้อมูล

## สิทธิ์ใน Firestore Rules

- ผู้ใช้ที่เข้าสู่ระบบอ่านข้อมูลห้องพักได้; การแก้ไขห้องทำได้เฉพาะ admin
- ผู้เช่าอ่านข้อมูล tenant, contract, bill และ complaint ที่ใช้อีเมลของตนเองเท่านั้น
- ผู้เช่าสร้าง complaint ของตนเองได้ แต่แก้สถานะหรือลบรายการไม่ได้
- admin อ่านและจัดการเอกสารใน collections ของระบบได้
- ผู้ดูแลสร้างบัญชีผู้เช่าได้จากแอป; ผู้เช่าเข้าสู่ระบบด้วยอีเมลและรหัสผ่านที่ผู้ดูแลตั้งให้
- แอปไม่มีการสมัครสมาชิกด้วยตนเอง และไม่บันทึกรหัสผ่านใน Firestore
