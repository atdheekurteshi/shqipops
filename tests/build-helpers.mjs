// Bundles the app modules that tests/*.test.mjs import from .test-build.
import {build} from 'esbuild';
const common={bundle:true,platform:'node',logLevel:'error'};
const services=['aiBudget','authSession','chatLifecycle','checkoutLifecycle','dashboardOptional','dashboardState','learningLifecycle','learningState','moduleAi','moduleDrafts','paymentPolicy','paymentStatus','signInAttempt'];
const inServer=['aiBudget','paymentPolicy'];
const server=(name,alias)=>build({...common,entryPoints:['server.ts'],format:'cjs',packages:'external',alias,outfile:`.test-build/${name}.cjs`});
await Promise.all([
 build({...common,format:'esm',outdir:'.test-build',outExtension:{'.js':'.mjs'},entryPoints:Object.fromEntries([...services.map(name=>[name,inServer.includes(name)?`server/${name}.ts`:`src/services/${name}.ts`]),['session-api','src/services/api.ts']])}),
 server('payment-server',{stripe:'./tests/payment-stripe-stub.mjs'}),
 server('ai-server',{'@google/genai':'./tests/ai-provider-stub.mjs'}),
]);
