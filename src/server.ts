import express, { Request, Response } from "express";

const app = express();
const port = 5000;

app.use(express.json());
app.use(express.urlencoded());

app.get("/", (_, res) => {
  res.status(200).send("I am alive!");
});

async function getCategories(): Promise<string[]> {
  const response = await fetch("https://api.chucknorris.io/jokes/categories");
  if (!response.ok)
    throw new Error("Ocurrió un error al hacer fetch a: api.chucknorris.io");
  return response.json();
}

app.get("/categories", async (_: Request, res: Response) => {
  try {
    const categories = await getCategories();
    return res.status(200).json({ data: categories });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Error al hacer fetch",
    });
  }
});

app.get("/joke/:category", async (req: Request, res: Response) => {
  const { category } = req.params;

  try {
    const categories = await getCategories();
    if (!categories.includes(category)) {
      return res.status(400).json({
        error: `Categoria inválida: '${category}'. Categorias disponibles: ${categories.join(
          ", "
        )}`,
      });
    }

    const response = await fetch(
      `https://api.chucknorris.io/jokes/random?category=${category}`
    );
    if (!response.ok) {
      throw new Error("Ocurrió un error al hacer fetch a: api.chucknorris.io");
    }

    const data = await response.json();
    res.status(200).json({
      id: data.id,
      url: data.url,
      category,
      value: data.value,
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Error al hacer fetch",
    });
  }
});

app.get("/search", async (req: Request, res: Response) => {
  const { query } = req.query;

  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Inválida query" });
  }

  try {
    const response = await fetch(
      `https://api.chucknorris.io/jokes/search?query=${encodeURIComponent(
        query
      )}`
    );
    if (!response.ok) {
      throw new Error("Ocurrió un error al hacer fetch a: api.chucknorris.io");
    }

    const data = await response.json();

    if (data.result.length === 0) {
      return res.status(404).json({ message: "No existen jokes" });
    }

    const jokes = data.result.map((joke: any) => ({
      id: joke.id,
      url: joke.url,
      category: joke.categories,
      value: joke.value,
    }));

    res.status(200).json({ data: jokes });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Error al hacer fetch",
    });
  }
});

app.listen(port, () => {
  console.info(`App listening in port: ${port}`);
});
