import "dotenv/config";
if(process.env.NODE_ENV==="production"){console.error("Refusing to seed demo accounts in production.");process.exit(1)}
import {PrismaClient} from "@prisma/client";import bcrypt from "bcryptjs";
const p=new PrismaClient();const roles=["STUDENT","INSTRUCTOR","TA","COURSE_MANAGER","ORGANIZATION_ADMIN","PLATFORM_ADMIN"] as const;
for(const role of roles){const email=`${role.toLowerCase()}@eduvate.local`;await p.user.upsert({where:{email},update:{},create:{email,name:`Demo ${role}`,role,passwordHash:await bcrypt.hash("EduvateDemo!2026",12),emailVerifiedAt:new Date(),profile:{create:{}},preferences:{create:{}}}});}
await p.$disconnect();console.log("Seeded role demo accounts. Development password: EduvateDemo!2026");