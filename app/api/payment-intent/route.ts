import{NextResponse}from"next/server";export async function POST(){return NextResponse.json({error:"Stripe отключён. Используйте оформление заказа PhoneStore."},{status:410});}
