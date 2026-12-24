// TODO: send every file in web/ to the website's S3 bucket, so the page can be opened from the bucket.
//   - PutObjectCommand from @aws-sdk/client-s3 (already in package.json), one call per file
//   - every file needs the right ContentType (text/html, text/css, text/javascript):
//     without it the browser downloads index.html instead of showing it
//   - MiniStack wants the bucket name in the path: new S3Client({ forcePathStyle: true })
//   - at the end, print the address of the page, with ?api=<the API's URL> (see npm run url)
// Run it with: ./bin/npm run upload

import { readdir, readFile } from "node:fs/promises";
import { extname } from "node:path";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// The same name as WebBucket's BucketName in serverless.yml (stage local).
const BUCKET = "ev-chargers-web-local";

// Without the right ContentType the browser downloads index.html instead of showing it.
const CONTENT_TYPES = {
    ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
};

// MiniStack wants the bucket name in the path (http://host/bucket/file), not in the host name.
// The address of MiniStack comes from AWS_ENDPOINT_URL in docker-compose.yml.
const s3 = new S3Client({ forcePathStyle: true });

for (const file of await readdir("web")) {
    await s3.send(
        new PutObjectCommand({
            Bucket: BUCKET,
            Key: file,
            Body: await readFile(`web/${file}`),
            ContentType: CONTENT_TYPES[extname(file)] ?? "application/octet-stream",
        }),
    );
    console.log("Postavljen", file);
}

const apiUrl = (process.argv[2] ?? "<URL iz npm run url, bez /chargers>").replace(/\/chargers\/?$/, "");
console.log(`\nStranica: http://${BUCKET}.s3-website.localhost:4566/index.html?api=${apiUrl}`);