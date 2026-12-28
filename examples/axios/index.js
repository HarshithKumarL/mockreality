import axios from "axios";
import { generateMocks } from "mockreality";

const { data } = await axios.get("https://example.com/api/products");
const result = generateMocks(data);
console.log(result.cases);
