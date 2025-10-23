# Fastify Multipart Repro

This is a minimal reproduction of an issue with fastify multipart that causes an uncaught exception and crashes node if a malformed multi-part form is sent

### Error output

```bash
node:events:496
      throw er; // Unhandled 'error' event
      ^

Error: Part terminated early due to unexpected end of multipart data
    at node_modules/@fastify/busboy/deps/dicer/lib/Dicer.js:57:36
    at process.processTicksAndRejections (node:internal/process/task_queues:85:11)
Emitted 'error' event on FileStream instance at:
    at PartStream.<anonymous> (node_modules/@fastify/busboy/lib/types/multipart.js:257:30)
    at PartStream.emit (node:events:518:28)
    at node_modules/@fastify/busboy/deps/dicer/lib/Dicer.js:57:22
    at process.processTicksAndRejections (node:internal/process/task_queues:85:11)

Node.js v22.17.1
```


### Start minimal server

```bash
node main.js
```

### Reproduction curl

This will cause emit an error on `data.file` before data is returned causing the server to crash crash with an uncaught error

```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: multipart/form-data; boundary=----MyBoundary" \
  --data-binary $'------MyBoundary\r\nContent-Disposition: form-data; name="file"; filename="my-picture.jpg"\r\nContent-Type: image/jpeg\r\n\r\nABC'
```

### Other curls

This one is not malformed and will succeed as expected

```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: multipart/form-data; boundary=----MyBoundary" \
  --data-binary $'------MyBoundary\r\nContent-Disposition: form-data; name="file"; filename="my-picture.jpg"\r\nContent-Type: image/jpeg\r\n\r\nABC\r\n------MyBoundary--\r\n'
```

This one is malformed, but includes no file content so it doesn't try to emit a file error, and returns 

```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: multipart/form-data; boundary=----MyBoundary" \
  --data-binary $'------MyBoundary\r\nContent-Disposition: form-data; name="file"; filename="my-picture.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'
```





