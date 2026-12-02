const handler = async (event) => {
  console.log("listTodos called");
  console.log("Query params:", event.queryStringParameters ?? {});

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "listTodos called, nothing read yet", todos: [] }),
  };
};

export { handler };
