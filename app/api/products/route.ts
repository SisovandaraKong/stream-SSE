export async function GET() {
  const res = await fetch("http://localhost:8080/api/v1/products");
  const data = await res.json();
  return Response.json(data);
}
