export const employeeResponse = {
  data: [
    {
      id: 101,
      name: "Fictional Employee",
      email: "employee@example.com",
      employment: { status: "active", startDate: "2026-01-15" }
    }
  ],
  page: { number: 1, size: 20, totalElements: 1 }
};

export const bankingResponse = {
  accountId: "00000000-0000-4000-8000-000000000001",
  transactions: [
    {
      id: "tx-fictional-001",
      amount: 125.5,
      currency: "USD",
      status: "completed",
      postedAt: "2026-01-15T10:30:00Z"
    }
  ]
};

export const ecommerceResponse = {
  products: [
    {
      sku: "SKU-FICT-001",
      name: "Fictional Product",
      price: 49.99,
      active: true,
      tags: ["demo", "fictional"]
    }
  ],
  cart: { items: [], total: 0 }
};

export const authenticationResponse = {
  user: { id: "user-fict-001", email: "demo@example.com" },
  token: "fictional-not-a-real-token",
  expiresAt: "2026-01-15T10:30:00Z"
};
