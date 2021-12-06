const LinkVM = function (link) {
    this.source = link.source;
    this.target = link.target;
    this.outgoing = link.outgoing;
    this.incoming = link.incoming;
};

module.exports = LinkVM;
