export type Product={id:string;name:string;slug:string;price:number;category:string;categoryId:string;description:string;image:string;featured:boolean;brand:string;model:string;stock:number;sku:string;active:boolean;};export type StoreCategory={id:string;name:string;slug:string;};export const categories=["All","Смартфоны","Чехлы и защита","Зарядка и кабели","Наушники и аудио","Аксессуары"] as const;
// Reference rate: official NBU USD rate for 19.12.2026. Override in hosting env when updating.
export const USD_UAH_RATE=Number(process.env.NEXT_PUBLIC_USD_UAH_RATE)||45.2542;
export const USD_UAH_RATE_DATE="19.12.2026";
export function formatUAH(price:number){return new Intl.NumberFormat("uk-UA",{style:"currency",currency:"UAH",maximumFractionDigits:0}).format(price);}
export function formatUSD(price:number){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2,maximumFractionDigits:2}).format(price/USD_UAH_RATE);}
export function formatPrice(price:number){return formatUAH(price)+" / "+formatUSD(price);}
