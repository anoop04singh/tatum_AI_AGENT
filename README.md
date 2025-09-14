# Tatum AI Agent

The Tatum AI Agent is an intelligent, conversational interface for interacting with blockchain data. Powered by Google's Gemini AI and the Tatum SDK, this application allows users to retrieve wallet balances, view transaction histories, fetch NFT metadata, simulate transactions, and more, all through a natural language chat interface.

## Application Architecture

The application follows a straightforward, component-based architecture where the user interface interacts with a powerful AI model, which in turn uses specialized tools (the Tatum SDK) to fetch and process blockchain data.

```
+-------------------------+      +------------------------+      +-----------------------+
|                         |      |                        |      |                       |
|   React Frontend (UI)   |----->|   Google Gemini AI     |----->|   Tatum SDK           |
| (src/pages/Index.tsx)   |      |   (Model & System      |      | (src/lib/tatum.ts)    |
|                         |      |    Instructions)       |      |                       |
+-------------------------+      +------------------------+      +-----------------------+
          ^                                |                             |
          |                                |                             |
          | Renders Data                   | Returns Tool Call (JSON)    | Fetches Data
          |                                | or Conversational Text      |
          |                                v                             v
+-------------------------+      +------------------------+      +-----------------------+
|                         |      |                        |      |                       |
|   Display Components    |<-----|   AI/Tool Logic        |<-----|   Blockchain Networks |
|  (src/components/*)     |      | (in Index.tsx)         |      | (Ethereum, Polygon, etc)|
|                         |      |                        |      |                       |
+-------------------------+      +------------------------+      +-----------------------+
```

**Flow:**
1.  The user enters a prompt in the React UI.
2.  The prompt is sent to the Gemini AI model, which is configured with a system instruction defining its capabilities and available tools.
3.  The AI analyzes the prompt:
    *   If it's a conversational query, it returns a text response.
    *   If it requires blockchain data, it returns a JSON object specifying the `action` (tool to use) and `parameters`.
4.  The React application parses the AI's response.
5.  If it's a tool call, the application initializes the Tatum SDK for the specified blockchain and calls the corresponding function with the provided parameters.
6.  The Tatum SDK interacts with the blockchain and returns the requested data.
7.  The React application displays the data using a dedicated component (e.g., `PortfolioDisplay`, `NftMetadataDisplay`).

---

## Features

-   **Wallet Portfolio:** View native, fungible (ERC-20), and non-fungible (NFT) token balances for any address.
-   **Transaction History:** Retrieve the latest transactions for a given address.
-   **NFT Metadata:** Fetch detailed metadata for a specific NFT, including its image, description, and attributes.
-   **Transaction Simulation:** Predict the outcome of native and ERC-20 token transfers without sending them to the blockchain.
-   **Exchange Rates:** Get real-time exchange rates between supported cryptocurrencies and fiat currencies.
-   **IPFS File Upload:** Upload files directly to the InterPlanetary File System (IPFS) for decentralized storage.

---

## Getting Started

### Prerequisites

-   Node.js (v18 or later)
-   npm or yarn

### Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Set Up Environment Variables:**
    Create a `.env` file in the root of the project and add your API keys. You can get these from the [Google AI Studio](https://aistudio.google.com/) and the [Tatum Dashboard](https://dashboard.tatum.io/).

    ```.env
    VITE_GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
    VITE_TATUM_API_KEY="YOUR_TATUM_API_KEY"
    ```

3.  **Run the Application:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:8080`.

---

## Available Functions (AI Tools)

The AI's capabilities are defined by a set of tools in `src/lib/data.ts`. When a user's prompt matches a tool's description, the AI returns a JSON object to trigger the corresponding function.

### 1. `get_wallet_portfolio`

-   **Description:** Gets the native token balance for a given address.
-   **User Input:** "Show me the balance for 0x78E8... on ethereum"
-   **AI Output:**
    ```json
    {
      "action": "get_wallet_portfolio",
      "parameters": {
        "address": "0x78E851C35326c9296485E9720D85CB3Bd153b428",
        "chain": "ethereum"
      }
    }
    ```
-   **Response Component:** `src/components/PortfolioDisplay.tsx`

### 2. `get_nft_balance`

-   **Description:** Gets the list of NFTs owned by a given address.
-   **User Input:** "What NFTs does vitalik.eth own on polygon?"
-   **AI Output:**
    ```json
    {
      "action": "get_nft_balance",
      "parameters": {
        "address": "vitalik.eth",
        "chain": "polygon"
      }
    }
    ```
-   **Response Component:** `src/components/NftPortfolioDisplay.tsx`

### 3. `get_transaction_history`

-   **Description:** Gets the recent transaction history for an address.
-   **User Input:** "Show me the last few transactions for 0x123... on solana"
-   **AI Output:**
    ```json
    {
      "action": "get_transaction_history",
      "parameters": {
        "address": "0x1234567890abcdef1234567890abcdef12345678",
        "chain": "solana"
      }
    }
    ```
-   **Response Component:** `src/components/TransactionHistoryDisplay.tsx`

### 4. `get_nft_metadata`

-   **Description:** Gets detailed metadata for a specific NFT.
-   **User Input:** "Fetch metadata for token 123 from contract 0xabc... on ethereum"
-   **AI Output:**
    ```json
    {
      "action": "get_nft_metadata",
      "parameters": {
        "tokenAddress": "0xabcdef1234567890abcdef1234567890abcdef",
        "tokenId": "123",
        "chain": "ethereum"
      }
    }
    ```
-   **Response Component:** `src/components/NftMetadataDisplay.tsx`

### 5. `simulate_native_transfer`

-   **Description:** Simulates a native token transfer to predict its outcome.
-   **User Input:** "Simulate sending 0.5 ETH from 0xsender... to 0xreceiver..."
-   **AI Output:**
    ```json
    {
      "action": "simulate_native_transfer",
      "parameters": {
        "from": "0xsender...",
        "to": "0xreceiver...",
        "value": "0.5",
        "chain": "ethereum"
      }
    }
    ```
-   **Response Component:** `src/components/TransactionSimulationDisplay.tsx`

### 6. `get_exchange_rate`

-   **Description:** Gets the current exchange rate between a cryptocurrency and a fiat currency.
-   **User Input:** "What is the price of Solana in EUR?"
-   **AI Output:**
    ```json
    {
      "action": "get_exchange_rate",
      "parameters": {
        "baseCurrency": "SOL",
        "quoteCurrency": "EUR"
      }
    }
    ```
-   **Response Component:** `src/components/ExchangeRateDisplay.tsx`

### 7. `upload_file_to_ipfs`

-   **Description:** Uploads a file to IPFS.
-   **User Input:** "I want to upload a file to IPFS"
-   **AI Output:**
    ```json
    {
      "action": "upload_file_to_ipfs",
      "parameters": {}
    }
    ```
-   **Response Component:** `src/components/IpfsUploader.tsx`

---

## Upcoming Features

We are constantly working to expand the agent's capabilities. Here's a preview of what's next:

-   **AI-Powered Virtual Wallet:** Manage your assets with an intelligent, conversational wallet.
-   **LLM Wallet Interactions:** Chat with your wallet to check balances and review activity in a more integrated way.
-   **Conversational Transactions:** Initiate transfers and swaps simply by talking to the agent.

---

## Tech Stack

-   **Framework:** React (with Vite)
-   **Language:** TypeScript
-   **Styling:** Tailwind CSS with shadcn/ui components
-   **AI Model:** Google Gemini 1.5 Flash
-   **Blockchain Interaction:** Tatum SDK
-   **Routing:** React Router