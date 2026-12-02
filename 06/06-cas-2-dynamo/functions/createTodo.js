const handler = async (event) => {
  console.log("createTodo called");
  console.log("Body:", event.body ?? null);

  return {
    statusCode: 201,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "createTodo called, nothing saved yet" }),
  };
};

export { handler };
