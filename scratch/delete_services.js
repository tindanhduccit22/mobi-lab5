const API_URL = 'https://kami-backend-5rs0.onrender.com';

async function main() {
  try {
    // 1. Auth login
    const authRes = await fetch(`${API_URL}/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '0373007856', password: '123' })
    });
    const authData = await authRes.json();
    const token = authData.token;
    console.log('Login token:', token);

    // 2. Fetch all services
    const res = await fetch(`${API_URL}/services`);
    const services = await res.json();
    console.log(`Found ${services.length} services.`);

    // 3. Delete all
    for (let i = 0; i < services.length; i++) {
      const s = services[i];
      const delRes = await fetch(`${API_URL}/services/${s._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log(`[${i + 1}/${services.length}] Deleted ${s.name} (${s._id}): ${delRes.status}`);
    }
    console.log('Finished clearing all services!');
  } catch (err) {
    console.error(err);
  }
}

main();
