import { generateMocks } from "mockreality";

const apiResponse = { id: 101, name: "Fictional Employee", active: true };
const result = generateMocks(apiResponse);

export function App() {
  return (
    <ul>
      {result.cases.map((mock) => (
        <li key={mock.id}>{mock.name}</li>
      ))}
    </ul>
  );
}
