const BASE_URL = 'http://localhost:3000/api';

async function testApi() {
  console.log('--- Wudase Maryam API Test ---');
  
  // 1. Test hitting a public NextAuth endpoint to verify server is up
  try {
    const csrfRes = await (await fetch(`${BASE_URL}/auth/csrf`)).json();
    if (csrfRes.csrfToken) {
       console.log('✅ NextAuth Session/CSRF endpoint is working.');
    } else {
       console.log('❌ NextAuth CSRF endpoint failed. No token found.');
    }
  } catch (e) {
    console.log('❌ Failed to connect to NextAuth API:', e.message);
  }

  // 2. Test registration
  const userPayload = {
    name: 'QA Bot User',
    email: `qa_bot_${Date.now()}@example.com`,
    password: 'Password123!'
  };

  try {
    const regRes = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userPayload)
    });
    
    if (regRes.ok) {
       console.log(`✅ Registration API working & DB Connected! Successfully registered ${userPayload.email}`);
    } else {
       const err = await regRes.text();
       console.log('❌ Registration API failed (Database might still be offline):', regRes.status, err);
    }
  } catch (e) {
    console.log('❌ Failed to connect to Registration API:', e.message);
  }

  // 3. Test protected Dashboard API (should return unauthorized without cookie)
  try {
    const dashRes = await fetch(`${BASE_URL}/dashboard`);
    if (dashRes.status === 401) {
       console.log('✅ Dashboard API correctly protected (401 returned for anonymous user).');
    } else {
       const dtxt = await dashRes.text();
       console.log('⚠️ Dashboard API returned unexpected response for anonymous user:', dashRes.status, dtxt.substring(0, 50));
    }
  } catch (e) {
    console.log('❌ Failed to connect to Dashboard API:', e.message);
  }
}

testApi();
