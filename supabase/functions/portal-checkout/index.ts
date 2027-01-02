// Requires a Stripe sandbox and exact configured origin; never accepts live keys.
import {createClient} from "npm:@supabase/supabase-js@2.49.8";
import {checkoutAmount} from "../_shared/payment-rules.mjs";
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'',allowed=Deno.env.get('PORTAL_ALLOWED_ORIGINS')||'',stripe=Deno.env.get('STRIPE_TEST_SECRET_KEY')||'';
 const cors=origin&&origin===allowed?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'}:{};
 const respond=(status:number,body:object)=>Response.json(body,{status,headers:{...cors,'Cache-Control':'no-store'}});
 if(!origin||origin!==allowed)return respond(403,{error:'Origin not allowed'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return respond(405,{error:'Use POST'});
 if(Deno.env.get('PORTAL_PAYMENT_MODE')!=='stripe-test'||!(/^(?:sk|rk)_test_[A-Za-z0-9_]+$/.test(stripe)))return respond(503,{error:'Test checkout disabled'});
 const jwt=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];if(!jwt)return respond(401,{error:'Sign in required'});
 const url=Deno.env.get('SUPABASE_URL')!,anon=Deno.env.get('SUPABASE_ANON_KEY')!,service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
 const caller=createClient(url,anon,{auth:{persistSession:false}}),admin=createClient(url,service,{auth:{persistSession:false}});
 const {data:{user},error}=await caller.auth.getUser(jwt);if(error||!user)return respond(401,{error:'Sign in required'});
 let body;try{const raw=await req.text();if(raw.length>2048)throw Error();body=JSON.parse(raw)}catch{return respond(400,{error:'Invalid request'})}
 if(!['audit','complete'].includes(body.desired)||typeof body.case_id!=='string'||!/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/.test(body.case_id))return respond(400,{error:'Invalid package'});
 const {data:o,error:orderError}=await admin.rpc('portal_checkout_start',{p_actor:user.id,p_case:body.case_id,p_desired:body.desired});
 if(orderError||!o||checkoutAmount(o.prior_package,o.desired_package)!==o.amount_cents)return respond(409,{error:'Test checkout not available'});
 try{
 const stripeURL='https://api.stripe.com/v1/checkout/sessions';
 let result;
 if(o.stripe_session_id)result=await fetch(stripeURL+'/'+encodeURIComponent(o.stripe_session_id),{headers:{Authorization:'Bearer '+stripe}});
 else{
 const basePath=Deno.env.get('PORTAL_TEST_RETURN_PATH')||'/croatiancitizenshipAustralia/portal/staging.html';
 if(!/^\/[a-zA-Z0-9_/-]*portal\/staging\.html$/.test(basePath))return respond(503,{error:'Invalid test return path'});
 const back=origin+basePath;
 const params=new URLSearchParams({'mode':'payment','allowed_payment_method_types[0]':'card','line_items[0][price_data][currency]':'aud','line_items[0][price_data][unit_amount]':String(o.amount_cents),'line_items[0][price_data][product_data][name]':'Croatian Citizenship ANZ | TEST '+(o.desired_package==='audit'?'Guided Application':o.prior_package==='audit'?'Complete Application upgrade':'Complete Application'),'line_items[0][quantity]':'1','client_reference_id':o.id,'metadata[order_id]':o.id,'success_url':back+'?checkout=returned','cancel_url':back+'?checkout=cancelled'});
 result=await fetch(stripeURL,{method:'POST',headers:{Authorization:'Bearer '+stripe,'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':'anz-test-v2-'+o.id},body:params})
 }
 const s=await result.json();if(!result.ok||s.livemode!==false||s.status!=='open'||typeof s.url!=='string'||!s.url.startsWith('https://checkout.stripe.com/')||s.amount_total!==o.amount_cents)return respond(409,{error:'Test checkout unavailable'});
 const {error:attach}=await admin.rpc('portal_checkout_attach',{p_order:o.id,p_session:s.id});if(attach)return respond(503,{error:'Test checkout not recorded'});
 return respond(200,{url:s.url});
 }catch{return respond(503,{error:'Test checkout unavailable'})}
});
