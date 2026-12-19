import{NextResponse}from"next/server";export async function POST(){return NextResponse.json({error:"Stripe отключён. Используйте LiqPay test checkout."},{status:410});}
