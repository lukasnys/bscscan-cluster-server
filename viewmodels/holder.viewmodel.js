const HolderVM = function (holder) {
    this.id = holder.id;
    this.quantity = holder.quantity;
    this.percentage = holder.percentage;
    this.holder_address = holder.holder_address;
};

module.exports = HolderVM;
