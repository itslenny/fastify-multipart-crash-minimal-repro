const fastify = require('fastify')()

fastify.register(require('@fastify/multipart'))

fastify.post('/', async function (req, reply) {

  // this line causes an uncaught exception, comment it out and it goes away
  // it seems if there is any async operation before req.file() the file.on('error') fires before the promise resolves
  // this causes an uncaught exception and exits node
  await new Promise(r => setImmediate(r))

  const data = await req.file()

  if (!data) {
    reply.send('no data returned')
    return
  }

  data.file.on('error', err => {
    console.log('FILE ERROR', err)
  })
  
  const buffer = await data.toBuffer()
  console.log('DATA:', buffer.toString())

  reply.send()
})

fastify.listen({ port: 3000 }, err => {
  if (err) throw err
  console.log(`server listening on ${fastify.server.address().port}`)
})