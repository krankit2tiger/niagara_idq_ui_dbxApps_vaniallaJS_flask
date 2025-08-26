class TableInfo:
    def __init__(self, row_count: int, column_count: int):
        self.row_count = row_count
        self.column_count = column_count

    def to_dict(self):
        return {
            "row_count": self.row_count,
            "column_count": self.column_count
        }