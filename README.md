# Buns & Brew Menu API

A REST API built with Express for managing menu items at Buns & Brew. It provides GET, POST, PUT and DELETE routes, uses JSON for requests and responses, and returns proper status codes for missing or invalid records.

## Setup

You need Node.js 18 or newer.

```bash
npm install
npm start
```

The server runs at http://localhost:3000. To use another port, set the `PORT` environment variable.

## Data model

Each menu item looks like this:

```json
{
  "id": 1,
  "name": "Espresso",
  "category": "drinks",
  "price": 120,
  "available": true
}
```

| Field       | Type    | Rules                                   |
|-------------|---------|-----------------------------------------|
| `id`        | number  | Assigned by the server                  |
| `name`      | string  | Required, not empty                     |
| `category`  | string  | Required, not empty                     |
| `price`     | number  | Required, in INR, 0 or more             |
| `available` | boolean | Optional, defaults to `true`            |

## Endpoints

| Method | Path              | Purpose              | Success | Missing record | Invalid input |
|--------|-------------------|----------------------|---------|----------------|---------------|
| GET    | `/api/items`      | List all items       | 200     | n/a            | n/a           |
| GET    | `/api/items/:id`  | Get one item         | 200     | 404            | 400           |
| POST   | `/api/items`      | Create an item       | 201     | n/a            | 400           |
| PUT    | `/api/items/:id`  | Replace an item      | 200     | 404            | 400           |
| DELETE | `/api/items/:id`  | Delete an item       | 204     | 404            | 400           |

Unknown routes return 404 with a JSON error. Malformed JSON returns 400.

## Try it with curl

Run these in a second terminal while the server is running.

```bash
# List all items
curl http://localhost:3000/api/items

# Get one item
curl http://localhost:3000/api/items/2

# Create an item (returns 201)
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Cold coffee","category":"drinks","price":180}'

# Replace item 4 (returns 200)
curl -X PUT http://localhost:3000/api/items/4 \
  -H "Content-Type: application/json" \
  -d '{"name":"Cold coffee","category":"drinks","price":190,"available":false}'

# Delete item 4 (returns 204, no body)
curl -i -X DELETE http://localhost:3000/api/items/4

# Missing record (returns 404)
curl -i http://localhost:3000/api/items/999

# Invalid input (returns 400)
curl -i -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"","category":"drinks","price":-5}'
```

On Windows PowerShell, put the JSON in double quotes and escape the inner quotes, for example `-d "{\"name\":\"Cold coffee\",\"category\":\"drinks\",\"price\":180}"`. Postman also works: set the method, enter the URL, and under **Body** choose **raw** and **JSON**.

## Decisions

- **Storage:** Items are kept in memory, so the data resets when the server restarts. A database would be the next step, but it was out of scope for this task.
- **Resource:** I chose menu items so the API matches the Buns & Brew landing page.
- **PUT replaces the whole item.** The request must include the required fields. `available` defaults to `true` if left out.
- **Invalid IDs** such as `abc` or `-1` return 400, while well-formed IDs that don't exist return 404. This makes it clear whether the request was malformed or the record is missing.
- **DELETE returns 204** with no body, which is the usual convention for a successful delete.
- **Location header:** A successful POST includes a `Location` header pointing to the new item.
