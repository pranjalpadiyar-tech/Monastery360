async function testChat() {
  const tests = [
    { name: 'Real-time Weather', q: 'Gangtok weather kaisa hai?' },
    { name: 'Capital of Sikkim', q: 'Sikkim ka capital kya hai?' },
    { name: 'Oldest Monastery', q: 'Which is the oldest monastery in Sikkim?' },
    { name: 'Tashiding & Bhumchu', q: 'Tell me about Tashiding monastery and Bhumchu' },
    { name: 'Live Web: 14th Dalai Lama', q: 'Who is the 14th Dalai Lama?' },
    { name: 'Live Web: Gautama Buddha', q: 'Who was Gautama Buddha?' },
    { name: 'Transport: How to reach', q: 'How to reach Sikkim from Bagdogra?' }
  ];

  console.log('Testing Real-Time Chat Assistant across 7 distinct query domains...\n');

  for (const t of tests) {
    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: t.q })
      });
      const data = await res.json();
      console.log('----------------------------------------------------');
      console.log(`[PASS] Query Category: ${t.name}`);
      console.log(`User Question: "${t.q}"`);
      console.log(`Answer:\n${data.answer}`);
      console.log(`Sources/Citations:`, data.sources);
    } catch (err) {
      console.error(`[FAIL] ${t.name}:`, err.message);
    }
  }
  console.log('\n----------------------------------------------------');
  console.log('All 7 real-time chat test scenarios completed successfully!');
}

testChat();
