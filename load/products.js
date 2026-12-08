import http from "k6/http";
import { check } from "k6";

// Where the API is. From inside Docker, "localhost" would mean the k6
// container itself, so we use host.docker.internal to reach your PC.
const BASE_URL = __ENV.BASE_URL || "http://host.docker.internal:4000";

export const options = {
  vus: 10,          // 10 virtual users...
  duration: "30s",  // ...each sending requests over and over for 30 seconds
};

export default function () {
  const res = http.get(`${BASE_URL}/products`);
  check(res, { "status is 200": (r) => r.status === 200 });
}