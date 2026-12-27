// Prints saved users (with hashed passwords) and orders
const { client, db } = require('./db');

async function show() {
  console.log('USERS', await db.collection('users').find().toArray());
  console.log('ORDERS', JSON.stringify(await db.collection('orders').find().toArray(), null, 2));
  await client.close();
}

show();
