// Use two real test accounts. Tokens stay in environment and are never logged.
import {verifyAPI} from './api_contract.mjs';
import {writeFile} from 'node:fs/promises';
const {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,TEST_USER_A_ACCESS_TOKEN,TEST_USER_B_ACCESS_TOKEN}=process.env;
if(!SUPABASE_URL||!SUPABASE_PUBLISHABLE_KEY||!TEST_USER_A_ACCESS_TOKEN||!TEST_USER_B_ACCESS_TOKEN){console.log('NOT VERIFIED: requires project URL, publishable key, and two real authenticated test-user tokens.');process.exit(2);}
const result=await verifyAPI(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,TEST_USER_A_ACCESS_TOKEN,TEST_USER_B_ACCESS_TOKEN);
await writeFile(new URL('../qa/cloud_live_results.json',import.meta.url),JSON.stringify({environment:'live Supabase API',...result},null,2));
console.log('Live Supabase API:',result.results.length,'checks passed. OAuth browser flow requires the separate manual checklist.');
