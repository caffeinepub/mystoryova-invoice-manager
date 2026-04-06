import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

persistent actor {
  type Item = {
    name : Text;
    quantity : Nat;
    pricePerUnit : Float;
  };

  type Invoice = {
    id : Nat;
    invoiceNumber : Text;
    createdAt : Text;
    customerName : Text;
    customerEmail : Text;
    customerPhone : Text;
    items : [Item];
    discountType : Text;
    discountValue : Float;
    gstRate : Float;
    isInterState : Bool;
    subtotal : Float;
    discountAmount : Float;
    taxableAmount : Float;
    cgst : Float;
    sgst : Float;
    igst : Float;
    grandTotal : Float;
    paymentStatus : Text;
    paymentMethod : Text;
    paymentId : Text;
  };

  var nextId : Nat = 1;
  let invoices = Map.empty<Nat, Invoice>();

  func formatInvoiceNumber(id : Nat) : Text {
    let s = id.toText();
    let padded = if (id < 10) {
      "000" # s;
    } else if (id < 100) {
      "00" # s;
    } else if (id < 1000) {
      "0" # s;
    } else {
      s;
    };
    "INV-" # padded;
  };

  public shared func createInvoice(invoice : Invoice) : async Invoice {
    let newId = nextId;
    let newInvoice : Invoice = {
      invoice with
      id = newId;
      invoiceNumber = formatInvoiceNumber(newId);
    };
    invoices.add(newId, newInvoice);
    nextId += 1;
    newInvoice;
  };

  public query func getInvoices() : async [Invoice] {
    invoices.values().toArray();
  };

  public query func getInvoice(id : Nat) : async Invoice {
    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?inv) { inv };
    };
  };

  public shared func updateInvoice(id : Nat, invoice : Invoice) : async () {
    invoices.add(id, invoice);
  };

  public shared func deleteInvoice(id : Nat) : async () {
    invoices.remove(id);
  };

  public query func getStats() : async {
    total : Nat;
    paid : Nat;
    pending : Nat;
    revenue : Float;
  } {
    var paid : Nat = 0;
    var pending : Nat = 0;
    var revenue : Float = 0.0;

    for (invoice in invoices.values()) {
      if (invoice.paymentStatus == "Paid") {
        paid += 1;
        revenue += invoice.grandTotal;
      } else {
        pending += 1;
      };
    };

    {
      total = invoices.size();
      paid;
      pending;
      revenue;
    };
  };

  public query func getNextInvoiceNumber() : async Text {
    formatInvoiceNumber(nextId);
  };
};
