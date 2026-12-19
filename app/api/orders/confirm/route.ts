import{NextResponse}from"next/server";export async function POST(){return NextResponse.json({error:"Старый Stripe endpoint отключён."},{status:410});}
