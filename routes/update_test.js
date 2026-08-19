const fs = require('fs');
const filePath = '../test/api/basket.test.ts';
let content = fs.readFileSync(filePath, 'utf8');

// 1. replace non-existing basket id expectation
const oldNonExisting = `  void it('GET empty basket when requesting non-existing basket id', async () => {
    const res = await request(app).get('/rest/basket/4711').set(authHeader)
    assert.equal(res.status, 200)
    assert.ok(res.headers['content-type']?.includes('application/json'))
    assert.ok(res.body.data === null || (typeof res.body.data === 'object' && Object.keys(res.body.data).length === 0))
  })`;

const newNonExisting = `  void it('GET empty basket when requesting non-existing basket id', async () => {
    const res = await request(app).get('/rest/basket/4711').set(authHeader)
    assert.equal(res.status, 401)
  })`;

content = content.replace(oldNonExisting, newNonExisting);

// 2. replace existing basket expectation from basket 1 to basket 2 for Jim
const oldExistingBasket = `  void it('GET existing basket with contained products by id', async () => {
    const res = await request(app).get('/rest/basket/1').set(authHeader)
    assert.equal(res.status, 200)
    assert.ok(res.headers['content-type']?.includes('application/json'))
    assert.equal(res.body.data.id, 1)
    assert.equal(res.body.data.Products.length, 3)
  })`;

const newExistingBasket = `  void it('GET existing basket with contained products by id', async () => {
    const res = await request(app).get('/rest/basket/2').set(authHeader)
    assert.equal(res.status, 200)
    assert.ok(res.headers['content-type']?.includes('application/json'))
    assert.equal(res.body.data.id, 2)
    assert.equal(res.body.data.Products.length, 1)
  })`;

content = content.replace(oldExistingBasket, newExistingBasket);

// 3. replace forged JWT request to basket 2 (Jim's own basket)
const oldForged = `    const res = await request(app)
      .get('/rest/basket/1')
      .set({ Authorization: 'Bearer ' + unsignedToken, 'content-type': 'application/json' })`;

const newForged = `    const res = await request(app)
      .get('/rest/basket/2')
      .set({ Authorization: 'Bearer ' + unsignedToken, 'content-type': 'application/json' })`;

content = content.replace(oldForged, newForged);

// 4. replace GET existing basket of another user assertion
const oldAnotherUser = `void describe('/rest/basket/:id', () => {
  void it('GET existing basket of another user', async () => {
    const { token } = await login(app, {
      email: 'bjoern.kimminich@gmail.com',
      password: 'bW9jLmxpYW1nQGhjaW5pbW1pay5ucmVvamI='
    })
    const res = await request(app)
      .get('/rest/basket/2')
      .set({ Authorization: 'Bearer ' + token })
    assert.equal(res.status, 200)
    assert.ok(res.headers['content-type']?.includes('application/json'))
    assert.equal(res.body.data.id, 2)
  })
})`;

const newAnotherUser = `void describe('/rest/basket/:id', () => {
  void it('GET existing basket of another user is not allowed', async () => {
    const { token } = await login(app, {
      email: 'bjoern.kimminich@gmail.com',
      password: 'bW9jLmxpYW1nQGhjaW5pbW1pay5ucmVvamI='
    })
    const res = await request(app)
      .get('/rest/basket/2')
      .set({ Authorization: 'Bearer ' + token })
    assert.equal(res.status, 401)
  })
})`;

content = content.replace(oldAnotherUser, newAnotherUser);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated basket.test.ts');
