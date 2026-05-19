import fetch from 'node-fetch';

async function testStatus() {
  const payload = {
    action: 'register',
    fullname: 'Test User',
    username: 'testu' + Math.floor(Math.random() * 1000),
    email: 'test' + Math.floor(Math.random() * 1000) + '@example.com',
    pass: 'password123',
    password: 'password123',
    device_id: 'test_device_123'
  };
  const res = await fetch('https://my-angge.x10.mx/api/sync.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  console.log(await res.text());
}
testStatus();
