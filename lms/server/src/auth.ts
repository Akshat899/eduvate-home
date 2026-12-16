import crypto from "node:crypto"; import bcrypt from "bcryptjs"; import jwt from "jsonwebtoken"; import { prisma } from "./db.js";
import type { Request,Response,NextFunction } from "express";
const secret=process.env.JWT_SECRET||"dev-only-change-this-secret-before-deploy";
const hash=(s:string)=>crypto.createHash("sha256").update(s).digest("hex");
export async function createSession(user:any,req:Request,res:Response){
 const raw=crypto.randomBytes(48).toString("hex"), expires=new Date(Date.now()+Number(process.env.SESSION_DAYS||7)*86400000);
 await prisma.session.create({data:{userId:user.id,tokenHash:hash(raw),expiresAt:expires,ip:req.ip,userAgent:req.get("user-agent")}});
 res.cookie("eduvate_session",raw,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",expires,path:"/"});
}
export async function auth(req:Request,res:Response,next:NextFunction){
 try{const raw=req.cookies?.eduvate_session;if(!raw)return res.status(401).json({error:"Authentication required"});
 const s=await prisma.session.findUnique({where:{tokenHash:hash(raw)},include:{user:true}});
 if(!s||s.revokedAt||s.expiresAt<=new Date()||s.user.status!=="ACTIVE")return res.status(401).json({error:"Session expired"});
 (req as any).user=s.user;(req as any).session=s;next();}catch(e){next(e)}
}
export function requireRoles(...roles:string[]){return(req:Request,res:Response,next:NextFunction)=>{if(!roles.includes((req as any).user?.role))return res.status(403).json({error:"Insufficient permissions"});next()}}
export async function audit(userId:string|undefined,action:string,resource?:string,details:any={}){await prisma.auditLog.create({data:{userId,action,resource,details}})}
export async function token(type:string,userId:string,minutes=30){const raw=crypto.randomBytes(32).toString("hex");await prisma.authToken.create({data:{userId,type,tokenHash:hash(raw),expiresAt:new Date(Date.now()+minutes*60000)}});return raw}
export async function consumeToken(raw:string,type:string){const h=hash(raw),t=await prisma.authToken.findUnique({where:{tokenHash:h}});if(!t||t.type!==type||t.consumedAt||t.expiresAt<=new Date())return null;await prisma.authToken.update({where:{id:t.id},data:{consumedAt:new Date()}});return t.userId}
export {hash};

// Like auth(), but anonymous visitors are allowed through (req.user stays undefined).
export async function optionalAuth(req:Request,_res:Response,next:NextFunction){
 try{const raw=req.cookies?.eduvate_session;
 if(raw){const s=await prisma.session.findUnique({where:{tokenHash:hash(raw)},include:{user:true}});
 if(s&&!s.revokedAt&&s.expiresAt>new Date()&&s.user.status==="ACTIVE"){(req as any).user=s.user;(req as any).session=s}}
 next()}catch(e){next(e)}
}
