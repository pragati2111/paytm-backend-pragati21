import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import MobileContainer from "@/components/MobileContainer";
import BottomNavigation from "@/components/BottomNavigation";
import TransactionItem from "@/components/TransactionItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Transaction } from "@shared/schema";

export default function TransactionHistory() {
  const { user } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesFilter = selectedFilter === "all" || transaction.type === selectedFilter;
    const matchesSearch = (transaction.description || '')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filters = [
    { key: "all", label: "All" },
    { key: "send", label: "Sent" },
    { key: "receive", label: "Received" },
    { key: "recharge", label: "Recharge" },
    { key: "bill_payment", label: "Bills" },
  ];

  return (
    <MobileContainer>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-primary text-white p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Transaction History</h2>
            <button data-testid="button-download-statement">
              <i className="fas fa-download text-xl"></i>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          <div className="p-4">
            {/* Filters */}
            <div className="flex space-x-2 mb-4 overflow-x-auto">
              {filters.map((filter) => (
                <Button
                  key={filter.key}
                  onClick={() => setSelectedFilter(filter.key)}
                  variant={selectedFilter === filter.key ? "default" : "outline"}
                  className={`flex-shrink-0 ${
                    selectedFilter === filter.key
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
                  data-testid={`button-filter-${filter.key}`}
                >
                  {filter.label}
                </Button>
              ))}
            </div>

            {/* Search */}
            <div className="relative mb-6">
              <Input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-transactions"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>

            {/* Transaction List */}
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <TransactionItem key={transaction.id} transaction={transaction} detailed />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <i className="fas fa-receipt text-4xl mb-4 opacity-50"></i>
                  <p>No transactions found</p>
                  {searchQuery && (
                    <p className="text-sm">Try adjusting your search or filter</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <BottomNavigation activeTab="history" />
      </div>
    </MobileContainer>
  );
}
