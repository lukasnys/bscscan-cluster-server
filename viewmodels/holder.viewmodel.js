const HolderVM = function (holder) {
    this.id = holder.id;
    this.name = holder.name;
    this.is_contract = holder.is_contract;
    this.quantity = holder.quantity;
    this.percentage = holder.percentage;
    this.holder_address = holder.holder_address;
};

module.exports = HolderVM;
