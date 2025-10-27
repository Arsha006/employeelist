(async () => {
  try {
    const postRes = await fetch('http://localhost:3000/api/employeelist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Script User', location: 'Local', position: 'Dev', salary: '1234' })
    });
    const postJson = await postRes.text();
    console.log('POST response:', postRes.status, postJson);

    const getRes = await fetch('http://localhost:3000/api/employeelist');
    const getJson = await getRes.text();
    console.log('GET response:', getRes.status, getJson);
  } catch (err) {
    console.error('Request error:', err);
  }
})();
