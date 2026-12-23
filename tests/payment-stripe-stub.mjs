import RealStripe from '../node_modules/stripe/esm/stripe.esm.node.js';
// Test-only checkout substitute; signature verification still uses real Stripe crypto.
export default class Stripe extends RealStripe {
 constructor(...args){
  super(...args);
  this.checkout={sessions:{create:async options=>{
   if(options.success_url!=='https://app.example.test/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}' || options.cancel_url!=='https://app.example.test/dashboard?payment=cancelled')throw Error('Untrusted return URL');
   if(options.line_items[0].price_data.unit_amount!==1900 || options.line_items[0].price_data.currency!=='usd')throw Error('Wrong product price');
   return {id:'cs_local_fixture',url:'https://checkout.stripe.com/c/pay/cs_local_fixture'};
  }}};
 }
}
