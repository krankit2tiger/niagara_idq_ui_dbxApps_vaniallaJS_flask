# Databricks notebook source
# MAGIC %sql
# MAGIC CREATE TABLE IF NOT EXISTS datafabric_catalog.niagara_idq.dq_rule_mapping_table (
# MAGIC   source_name STRING,
# MAGIC   table_name STRING,
# MAGIC   expectation_suite_name STRING,
# MAGIC   library_name STRING,
# MAGIC   business_tags  STRING,
# MAGIC   expectations STRING,  -- Store as JSON string
# MAGIC   created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP()
# MAGIC )
# MAGIC USING DELTA
# MAGIC COMMENT 'Table for storing validation rules'
# MAGIC TBLPROPERTIES (
# MAGIC   'delta.feature.allowColumnDefaults' = 'enabled'
# MAGIC );

# COMMAND ----------

# MAGIC %sql
# MAGIC select * from datafabric_catalog.niagara_idq.dq_rule_mapping_table

# COMMAND ----------

# MAGIC %sql
# MAGIC CREATE TABLE IF NOT EXISTS datafabric_catalog.niagara_idq.tbl_validation_rule (
# MAGIC   validation_id BIGINT GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1) NOT NULL,
# MAGIC   validation_library_name STRING NOT NULL,
# MAGIC   validation_name STRING NOT NULL,
# MAGIC   validation_desc STRING,
# MAGIC   validation_type STRING,
# MAGIC   validation_metrics STRING,
# MAGIC   created_by STRING,
# MAGIC   created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
# MAGIC   last_modified_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
# MAGIC   is_active BOOLEAN DEFAULT FALSE,
# MAGIC   CONSTRAINT pk_tbl_validation_rule PRIMARY KEY (validation_id)
# MAGIC )
# MAGIC USING DELTA
# MAGIC COMMENT 'Table for storing validation rules'
# MAGIC TBLPROPERTIES (
# MAGIC   'delta.feature.allowColumnDefaults' = 'enabled'
# MAGIC );

# COMMAND ----------

# MAGIC %sql
# MAGIC INSERT INTO datafabric_catalog.niagara_idq.tbl_validation_rule (validation_library_name,validation_name,validation_desc,validation_type,validation_metrics,created_by,created_date,last_modified_date,is_active) VALUES
# MAGIC 	 ('GreatExpectations','expect_table_column_count_to_equal','Expect the number of columns to equal a value','Table shape','Validity','system','2024-06-04 17:52:51.74','2024-06-04 17:52:51.74',1),
# MAGIC 	 ('GreatExpectations','expect_table_columns_to_match_ordered_list','Expect the columns to exactly match a specified list.','Table shape','Accuracy','system','2024-06-04 17:52:51.973','2024-06-04 17:52:51.973',1),
# MAGIC 	 ('GreatExpectations','expect_table_row_count_to_be_between','Expect the number of rows to be between two values.','Table shape','Completeness','system','2024-06-04 17:52:52.31','2024-06-04 17:52:52.31',1),
# MAGIC 	 ('GreatExpectations','expect_table_column_count_to_be_between','Expect the number of columns to be between two values','Table shape','Consistency','system','2024-06-04 17:52:52.543','2024-06-04 17:52:52.543',1),
# MAGIC 	 ('GreatExpectations','expect_column_to_exist','Expect the specified column to exist','Table shape','Accuracy','system','2024-06-04 17:52:52.767','2024-06-04 17:52:52.767',1),
# MAGIC 	 ('GreatExpectations','expect_table_row_count_to_equal','Expect the number of rows to equal a value.','Table shape','Accuracy','system','2024-06-04 17:52:53.43','2024-06-04 17:52:53.43',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_unique','Expect each column value to be unique.','Missing values, unique values, and types','Uniqueness','system','2024-06-04 17:52:53.75','2024-06-04 17:52:53.75',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_not_be_null','Expect column values to not be null.','Missing values, unique values, and types','Completeness','system','2024-06-04 17:52:54.39','2024-06-04 17:52:54.39',1),
# MAGIC 	 ('GreatExpectations','expect_compound_columns_to_be_unique','Expect that the columns are unique together, e.g. a multi-column primary key Note that all instances of any duplicates are considered failed','Multi-column','Uniqueness','system','2024-06-04 17:52:54.66','2024-06-04 17:52:54.66',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_null','Expect column values to be null.','Missing values, unique values, and types','Uniqueness','system','2024-06-04 17:52:54.967','2024-06-04 17:52:54.967',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_of_type','Expect a column to contain values of a specified data type.','Missing values, unique values, and types','Validity','system','2024-06-04 17:52:55.197','2024-06-04 17:52:55.197',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_in_type_list','Expect a column to contain values from a specified type list.','Missing values, unique values, and types','Validity','system','2024-06-04 17:52:55.423','2024-06-04 17:52:55.423',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_in_set','Expect each column value to be in a given set.','Sets and ranges','Completeness','system','2024-06-04 17:52:55.78','2024-06-04 17:52:55.78',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_not_be_in_set','Expect each column value not to be in a given set.','Sets and ranges','Completeness','system','2024-06-04 17:52:56.01','2024-06-04 17:52:56.01',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_between','Expect column entries to be between a minimum value and a maximum value (inclusive)','Sets and ranges','Consistency','system','2024-06-04 17:52:56.243','2024-06-04 17:52:56.243',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_increasing','Expect column values to be increasing.','Sets and ranges','Consistency','system','2024-06-04 17:52:56.5','2024-06-04 17:52:56.5',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_be_decreasing','Expect column values to be decreasing.','Sets and ranges','Consistency','system','2024-06-04 17:52:56.807','2024-06-04 17:52:56.807',1),
# MAGIC 	 ('GreatExpectations','expect_column_value_lengths_to_be_between','Expect column entries to be strings with length between a minimum value and a maximum value (inclusive).','String matching','Consistency','system','2024-06-04 17:52:57.033','2024-06-04 17:52:57.033',1),
# MAGIC 	 ('GreatExpectations','expect_column_value_lengths_to_equal','Expect column entries to be strings with length equal to the provided value','String matching','Accuracy','system','2024-06-04 17:52:57.26','2024-06-04 17:52:57.26',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_match_regex','Expect column entries to be strings that match a given regular expression.','String matching','Validity','system','2024-06-04 17:52:57.533','2024-06-04 17:52:57.533',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_not_match_regex','Expect column entries to be strings that do NOT match a given regular expression','String matching','Validity','system','2024-06-04 17:52:57.763','2024-06-04 17:52:57.763',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_match_regex_list','Expect the column entries to be strings that can be matched to either any of or all of a list of regular expressions. Matches can be anywhere in the string.','String matching','Consistency','system','2024-06-04 17:52:58.8','2024-06-04 17:52:58.8',1),
# MAGIC 	 ('GreatExpectations','expect_column_values_to_not_match_regex_list','Expect the column entries to be strings that do not match any of a list of regular expressions. Matches can be anywhere in the string.','String matching','Consistency','system','2024-06-04 17:52:59.07','2024-06-04 17:52:59.07',1),
# MAGIC 	 ('GreatExpectations','expect_column_parameterized_distribution_ks_test_p_value_to_be_greater_than','Expect the column values to be distributed similarly to a scipy distribution','Distributional functions','Consistency','system','2024-06-04 17:52:59.377','2024-06-04 17:52:59.377',0),
# MAGIC 	 ('GreatExpectations','expect_column_distinct_values_to_be_in_set','Expect the set of distinct column values to be contained by a given set.','Aggregate functions','Completeness','system','2024-06-04 17:52:59.703','2024-06-04 17:52:59.703',1),
# MAGIC 	 ('GreatExpectations','expect_column_distinct_values_to_equal_set','Expect the set of distinct column values to equal a given set','Aggregate functions','Completeness','system','2024-06-04 17:53:00.173','2024-06-04 17:53:00.173',1),
# MAGIC 	 ('GreatExpectations','expect_column_distinct_values_to_contain_set','Expect the set of distinct column values to contain a given set','Aggregate functions','Completeness','system','2024-06-04 17:53:00.403','2024-06-04 17:53:00.403',1),
# MAGIC 	 ('GreatExpectations','expect_column_mean_to_be_between','Expect the column mean to be between a minimum value and a maximum value (inclusive).','Aggregate functions','Consistency','system','2024-06-04 17:53:00.633','2024-06-04 17:53:00.633',1),
# MAGIC 	 ('GreatExpectations','expect_column_median_to_be_between','Expect the column median to be between a minimum value and a maximum value.','Aggregate functions','Consistency','system','2024-06-04 17:53:00.863','2024-06-04 17:53:00.863',1),
# MAGIC 	 ('GreatExpectations','expect_column_quantile_values_to_be_between','Expect specific provided column quantiles to be between provided minimum and maximum values.','Aggregate functions','Consistency','system','2024-06-04 17:53:01.113','2024-06-04 17:53:01.113',0),
# MAGIC 	 ('GreatExpectations','expect_column_stdev_to_be_between','Expect the column standard deviation to be between a minimum value and a maximum value. Uses sample standard deviation (normalized by N-1).','Aggregate functions','Consistency','system','2024-06-04 17:53:01.33','2024-06-04 17:53:01.33',1),
# MAGIC 	 ('GreatExpectations','expect_column_unique_value_count_to_be_between','Expect the number of unique values to be between a minimum value and a maximum value','Aggregate functions','Uniqueness','system','2024-06-04 17:53:01.557','2024-06-04 17:53:01.557',1),
# MAGIC 	 ('GreatExpectations','expect_column_proportion_of_unique_values_to_be_between','Expect the proportion of unique values to be between a minimum value and a maximum value.','Aggregate functions','Uniqueness','system','2024-06-04 17:53:01.9','2024-06-04 17:53:01.9',1),
# MAGIC 	 ('GreatExpectations','expect_column_most_common_value_to_be_in_set','Expect the most common value to be within the designated value set','Aggregate functions','Consistency','system','2024-06-04 17:53:02.13','2024-06-04 17:53:02.13',1),
# MAGIC 	 ('GreatExpectations','expect_column_sum_to_be_between','Expect the column to sum to be between an min and max value','Aggregate functions','Consistency','system','2024-06-04 17:53:02.36','2024-06-04 17:53:02.36',1),
# MAGIC 	 ('GreatExpectations','expect_column_min_to_be_between','Expect the column minimum to be between an min and max value','Aggregate functions','Consistency','system','2024-06-04 17:53:02.787','2024-06-04 17:53:02.787',1),
# MAGIC 	 ('GreatExpectations','expect_column_max_to_be_between','Expect the column max to be between an min and max value','Aggregate functions','Consistency','system','2024-06-04 17:53:04.597','2024-06-04 17:53:04.597',1),
# MAGIC 	 ('GreatExpectations','expect_column_chisquare_test_p_value_to_be_greater_than','Expect column values to be distributed similarly to the provided categorical partition','Distributional functions','Accuracy','system','2024-06-04 17:53:05.383','2024-06-04 17:53:05.383',0),
# MAGIC 	 ('GreatExpectations','expect_column_bootstrapped_ks_test_p_value_to_be_greater_than','Expect column values to be distributed similarly to the provided continuous partition.','Distributional functions','Accuracy','system','2024-06-04 17:53:05.847','2024-06-04 17:53:05.847',0),
# MAGIC 	 ('GreatExpectations','expect_column_kl_divergence_to_be_less_than','Expect the Kulback-Leibler (KL) divergence (relative entropy) of the specified column with respect to the partition object to be lower than the provided threshold.','Distributional functions','Accuracy','system','2024-06-04 17:53:06.357','2024-06-04 17:53:06.357',0),
# MAGIC 	 ('GreatExpectations','expect_column_pair_values_to_be_equal','Expect the values in column A to be the same as column B.','Multi-column','Validity','system','2024-06-04 17:53:06.59','2024-06-04 17:53:06.59',1),
# MAGIC 	 ('GreatExpectations','expect_column_pair_values_A_to_be_greater_than_B','Expect values in column A to be greater than column B','Multi-column','Consistency','system','2024-06-04 17:53:06.82','2024-06-04 17:53:06.82',1),
# MAGIC 	 ('GreatExpectations','expect_column_pair_values_to_be_in_set','Expect paired values from columns A and B to belong to a set of valid pairs.','Multi-column','Completeness','system','2024-06-04 17:53:07.203','2024-06-04 17:53:07.203',0),
# MAGIC 	 ('GreatExpectations','expect_multicolumn_values_to_be_unique','Expect the multiCoumn to be Unique','Multi-column','Uniqueness','system','2024-06-04 17:53:07.453','2024-06-04 17:53:07.453',1),
# MAGIC 	 ('GreatExpectations','expect_multicolumn_sum_to_equal','Expects that sum of all rows for a set of columns is equal to a specific value','Multi-column','Validity','system','2024-06-04 17:53:07.7','2024-06-04 17:53:07.7',0),
# MAGIC 	 ('GreatExpectations','_expect_column_values_to_be_of_type__aggregate','Expect the column value of type aggregates','Missing values, unique values, and types','Validity','system','2024-06-04 17:53:08.22','2024-06-04 17:53:08.22',0),
# MAGIC 	 ('GreatExpectations','_expect_column_values_to_be_of_type__map','Expect the column value of type map','Missing values, unique values, and types','Validity','system','2024-06-04 17:53:08.713','2024-06-04 17:53:08.713',0),
# MAGIC 	 ('GreatExpectations','_expect_column_values_to_be_in_type_list__aggregate','Expect the column value of type list aggregates','Sets and ranges','Validity','system','2024-06-04 17:53:09.047','2024-06-04 17:53:09.047',0),
# MAGIC 	 ('GreatExpectations','expect_column_value_z_scores_to_be_less_than','Expect the Z-scores of a columns values to be less than a given threshold','Distributional functions','Consistency','system','2024-06-04 17:53:09.3','2024-06-04 17:53:09.3',0),
# MAGIC 	 ('GreatExpectations','expect_distinct_foreign_key_to_be_present_in_primary_key_table','Expect the Foreign key values to be present in Primary key table','Missing values, unique values, and types','Validity','system','2024-06-04 17:53:09.54','2024-06-04 17:53:09.54',0),
# MAGIC 	 ('Soda','soda_standard_numeric','Compares numeric metrics like avg, max, min, duplicate_count, etc., with a given threshold value (Eg: checks for dataset.column_name: avg <= 100). Passes if the average of column values is less than or equal to 100.','Aggregate functions','Consistency','system','2024-06-04 17:53:09.887','2024-06-04 17:53:09.887',1),
# MAGIC 	 ('Soda','soda_user_defined','Executes a user-defined query and compares the numeric result with a threshold value (Eg: checks for dataset: custom_query == "SELECT COUNT(*) FROM dataset WHERE condition"). The rule will pass if the query result satisfies the threshold condition.','Multi-column','Validity','system','2024-06-04 17:53:10.13','2024-06-04 17:53:10.13',1),
# MAGIC 	 ('Soda','soda_standard_reference','Ensures the values in a column match values from a reference table like foreign key check (Eg: checks for dataset.column_name: reference_match(table_reference.column_name). Passes if the values in the column match those in the reference table.','Multi-column','Uniqueness','system','2024-06-04 17:53:10.407','2024-06-04 17:53:10.407',1),
# MAGIC 	 ('Soda','soda_standard_validity','Validates data for format, length, min/max values, regex, or valid values, and checks if the invalid count/percentage exceeds a given threshold (Eg: checks for dataset.column_name: invalid_percent <= 5). Passes if invalid values are less than or equal to 5% of the total.','Multi-column','Validity','system','2024-06-04 17:53:11.013','2024-06-04 17:53:11.013',1),
# MAGIC 	 ('Soda','soda_standard_cross','Cross-checks and compares row counts between two datasets (Eg: checks for dataset_A.row_count == dataset_B.row_count). Passes if both datasets have the same number of rows.','Multi-column','Validity','system','2024-06-04 17:53:11.257','2024-06-04 17:53:11.257',1),
# MAGIC 	 ('Soda','soda_standard_schema','Validates schema properties like the presence or absence of columns like column_exist, unwanted_column (Eg: checks for dataset: column_exist(["column1", "column2"])). Passes if all specified columns are present or no unwanted columns are found.','Missing values, unique values, and types','Uniqueness','system','2024-06-04 17:53:11.487','2024-06-04 17:53:11.487',1);
# MAGIC

# COMMAND ----------

# MAGIC %sql
# MAGIC select* from datafabric_catalog.niagara_idq.tbl_validation_rule

# COMMAND ----------

# MAGIC %sql
# MAGIC drop table if exists datafabric_catalog.niagara_idq.tbl_validation_rule_parameter

# COMMAND ----------

# MAGIC %sql
# MAGIC CREATE TABLE IF NOT EXISTS datafabric_catalog.niagara_idq.tbl_validation_rule_parameter (
# MAGIC   validation_parameter_id BIGINT GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1) NOT NULL,
# MAGIC   validation_id BIGINT NOT NULL,
# MAGIC   parameter_index INT,
# MAGIC   parameter_name STRING NOT NULL,
# MAGIC   parameter_label_name STRING NOT NULL,
# MAGIC   parameter_desc STRING,
# MAGIC   is_mandatory BOOLEAN DEFAULT FALSE NOT NULL,
# MAGIC   parameter_data_type STRING,
# MAGIC   allowed_values STRING,
# MAGIC   default_value STRING,
# MAGIC   created_by STRING,
# MAGIC   created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
# MAGIC   last_modified_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
# MAGIC   is_active BOOLEAN DEFAULT FALSE,
# MAGIC   CONSTRAINT pk_tbl_validation_parameter PRIMARY KEY (validation_parameter_id),
# MAGIC   CONSTRAINT fk_validation_parameter__validation_rule FOREIGN KEY (validation_id) 
# MAGIC     REFERENCES datafabric_catalog.niagara_idq.tbl_validation_rule(validation_id)
# MAGIC )
# MAGIC USING DELTA
# MAGIC COMMENT 'Table for storing validation rule parameters'
# MAGIC TBLPROPERTIES (
# MAGIC   'delta.feature.allowColumnDefaults' = 'enabled'
# MAGIC );

# COMMAND ----------

# %sql
# INSERT INTO datafabric_catalog.niagara_idq.tbl_validation_rule_parameter (validation_id,parameter_index,parameter_name,parameter_label_name,parameter_desc,is_mandatory,parameter_data_type,allowed_values,default_value,created_by,created_date,last_modified_date,is_active) VALUES
# 	 (1,1,'value','Expected Column Count','Column count value',1,'int','','','system','2024-06-04 17:53:14.763','2024-06-04 17:53:14.763',1),
# 	 (2,1,'column_list','Column List','Select columns from drop-down in same order as expected',1,'list','\$column','','system','2024-06-04 17:53:15.04','2024-06-04 17:53:15.04',1)

# COMMAND ----------

# MAGIC %sql
# MAGIC select * from datafabric_catalog.niagara_idq.tbl_validation_rule_parameter

# COMMAND ----------

# MAGIC %sql
# MAGIC INSERT INTO datafabric_catalog.niagara_idq.tbl_validation_rule_parameter (validation_id,parameter_index,parameter_name,parameter_label_name,parameter_desc,is_mandatory,parameter_data_type,allowed_values,default_value,created_by,created_date,last_modified_date,is_active) VALUES
# MAGIC 	 (1,1,'value','Expected Column Count','Column count value',1,'int','','','system','2024-06-04 17:53:14.763','2024-06-04 17:53:14.763',1),
# MAGIC 	 (2,1,'column_list','Column List','Select columns from drop-down in same order as expected',1,'list','\$column','','system','2024-06-04 17:53:15.04','2024-06-04 17:53:15.04',1),
# MAGIC 	 (3,1,'min_value','Minimum Count','Minimum number of records that should be present',1,'int','','','system','2024-06-04 17:53:15.267','2024-06-04 17:53:15.267',1),
# MAGIC 	 (3,2,'max_value','Maximum Count','Maximum number of records that should be present',1,'int','','','system','2024-06-04 17:53:15.503','2024-06-04 17:53:15.503',1),
# MAGIC 	 (4,1,'min_value','Minimum Count','Minimum number of columns',1,'int','','','system','2024-06-04 17:53:15.74','2024-06-04 17:53:15.74',1),
# MAGIC 	 (4,2,'max_value','Maximum Count','Maximum number of columns',1,'int','','','system','2024-06-04 17:53:16.243','2024-06-04 17:53:16.243',1),
# MAGIC 	 (5,1,'column','Column Name','Column name to exist',1,'str','\$column','','system','2024-06-04 17:53:16.657','2024-06-04 17:53:16.657',1),
# MAGIC 	 (6,1,'value','Total Records Count','Exact number of records that should be present',1,'int','','','system','2024-06-04 17:53:17.327','2024-06-04 17:53:17.327',1),
# MAGIC 	 (7,1,'column','Column Name','Column Name having unique value',1,'str','\$column','','system','2024-06-04 17:53:17.623','2024-06-04 17:53:17.623',1),
# MAGIC 	 (7,2,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:17.86','2024-06-04 17:53:17.86',1),
# MAGIC 	 (8,1,'column','Column Name','Column Name having no null value',1,'str','\$column','','system','2024-06-04 17:53:18.217','2024-06-04 17:53:18.217',1),
# MAGIC 	 (8,2,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:18.45','2024-06-04 17:53:18.45',1),
# MAGIC 	 (9,1,'column_list','Column List','List of column combinations to be unique. Eg.EmployeeID, EmployeeName
# MAGIC ',1,'list','\$column','','system','2024-06-04 17:53:18.72','2024-06-04 17:53:18.72',1),
# MAGIC 	 (9,2,'ignore_row_if','Ignore Row If','Ignore Row If',1,'str','','','system','2024-06-04 17:53:18.953','2024-06-04 17:53:18.953',0),
# MAGIC 	 (10,1,'column','Column Name','Column Name having null values',1,'str','\$column','','system','2024-06-04 17:53:19.19','2024-06-04 17:53:19.19',1),
# MAGIC 	 (10,2,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:19.58','2024-06-04 17:53:19.58',1),
# MAGIC 	 (11,1,'column','Column Name','Column Name to be of Data Type',1,'str','\$column','','system','2024-06-04 17:53:19.97','2024-06-04 17:53:19.97',1),
# MAGIC 	 (11,2,'type_','Data Type','Expected Data Type. Eg. IntegerType,StringType,DoubleType,BooleanType
# MAGIC ',1,'str','["IntegerType","StringType","DoubleType","BooleanType"]','','system','2024-06-04 17:53:20.207','2024-06-04 17:53:20.207',1),
# MAGIC 	 (11,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:20.45','2024-06-04 17:53:20.45',1),
# MAGIC 	 (12,1,'column','Column Name','Column Name to be in Data Type list',1,'str','\$column','','system','2024-06-04 17:53:20.69','2024-06-04 17:53:20.69',1),
# MAGIC 	 (12,2,'type_list','Data Types List','Expected Data Types in a list. Eg. IntegerType,StringType,DoubleType,BooleanType',1,'list','["IntegerType","StringType","DoubleType","BooleanType"]','','system','2024-06-04 17:53:21.063','2024-06-04 17:53:21.063',1),
# MAGIC 	 (12,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:21.307','2024-06-04 17:53:21.307',1),
# MAGIC 	 (13,1,'column','Column Name','Column Name having expected values from the list',1,'str','\$column','','system','2024-06-04 17:53:22.04','2024-06-04 17:53:22.04',1),
# MAGIC 	 (13,2,'value_set','Values List','Expected Values List',1,'set','','','system','2024-06-04 17:53:22.41','2024-06-04 17:53:22.41',1),
# MAGIC 	 (13,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:22.737','2024-06-04 17:53:22.737',1),
# MAGIC 	 (13,4,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:23.453','2024-06-04 17:53:23.453',0),
# MAGIC 	 (14,1,'column','Column Name','Column Name not having expected values from the list',1,'str','\$column','','system','2024-06-04 17:53:23.713','2024-06-04 17:53:23.713',1),
# MAGIC 	 (14,2,'value_set','Values List','Expected Values List',1,'set','','','system','2024-06-04 17:53:24.09','2024-06-04 17:53:24.09',1),
# MAGIC 	 (14,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:24.377','2024-06-04 17:53:24.377',1),
# MAGIC 	 (14,4,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:24.707','2024-06-04 17:53:24.707',0),
# MAGIC 	 (15,1,'column','Column Name','Column Name having values to be between',1,'str','\$column','','system','2024-06-04 17:53:24.97','2024-06-04 17:53:24.97',1),
# MAGIC 	 (15,2,'min_value','Minimum Value','The minimum value for a column entry',1,'float','','','system','2024-06-04 17:53:25.207','2024-06-04 17:53:25.207',1),
# MAGIC 	 (15,3,'max_value','Maximum Value','The maximum value for a column entry',1,'float','','','system','2024-06-04 17:53:25.443','2024-06-04 17:53:25.443',1),
# MAGIC 	 (15,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:25.8','2024-06-04 17:53:25.8',1),
# MAGIC 	 (15,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:26.033','2024-06-04 17:53:26.033',1),
# MAGIC 	 (15,6,'allow_cross_type_comparisons','Allow Cross Type Comparisons','If True, allow comparisons between types (e.g. integer and string). Otherwise, attempting such comparisons will raise an exception',0,'float','["True", "False"]','','system','2024-06-04 17:53:26.27','2024-06-04 17:53:26.27',0),
# MAGIC 	 (15,7,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:26.503','2024-06-04 17:53:26.503',0),
# MAGIC 	 (15,8,'output_strftime_format','Output String Time Format','A valid strfime format for datetime output. Only used if parse strings as datetimes is True',0,'str','','','system','2024-06-04 17:53:26.74','2024-06-04 17:53:26.74',0),
# MAGIC 	 (15,9,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:26.987','2024-06-04 17:53:26.987',1),
# MAGIC 	 (16,1,'column','Column Name','Column Name having values to be strictly increasing',1,'str','\$column','','system','2024-06-04 17:53:27.237','2024-06-04 17:53:27.237',1),
# MAGIC 	 (16,2,'strictly','Is Strictly Increasing','If True, values must be strictly greater than previous values',0,'bool','["True", "False"]','','system','2024-06-04 17:53:27.613','2024-06-04 17:53:27.613',0),
# MAGIC 	 (16,3,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:27.867','2024-06-04 17:53:27.867',0),
# MAGIC 	 (16,4,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:28.177','2024-06-04 17:53:28.177',1),
# MAGIC 	 (17,1,'column','Column Name','Column Name having values to be strictly decreasing',1,'str','\$column','','system','2024-06-04 17:53:28.437','2024-06-04 17:53:28.437',1),
# MAGIC 	 (17,2,'strictly','Is Strictly Decreasing','If True, values must be strictly smaller than previous values',0,'bool','["True", "False"]','','system','2024-06-04 17:53:28.723','2024-06-04 17:53:28.723',0),
# MAGIC 	 (17,3,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:29.377','2024-06-04 17:53:29.377',0),
# MAGIC 	 (17,4,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:29.703','2024-06-04 17:53:29.703',1),
# MAGIC 	 (18,1,'column','Column Name','Column Name having values of length between minimum and maximum value',1,'str','\$column','','system','2024-06-04 17:53:29.957','2024-06-04 17:53:29.957',1),
# MAGIC 	 (18,2,'min_value','Minimum Value','The minimum value for a column entry length',1,'int','','','system','2024-06-04 17:53:30.313','2024-06-04 17:53:30.313',1),
# MAGIC 	 (18,3,'max_value','Maximum Value','The maximum value for a column entry length',1,'int','','','system','2024-06-04 17:53:30.58','2024-06-04 17:53:30.58',1),
# MAGIC 	 (18,4,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:30.923','2024-06-04 17:53:30.923',1),
# MAGIC 	 (19,1,'column','Column Name','Column Name having values of length to be Column Value Length',1,'str','\$column','','system','2024-06-04 17:53:31.387','2024-06-04 17:53:31.387',1),
# MAGIC 	 (19,2,'value','Column Values Length','The expected value for a column entry length',1,'int','','','system','2024-06-04 17:53:31.627','2024-06-04 17:53:31.627',1),
# MAGIC 	 (19,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:31.87','2024-06-04 17:53:31.87',1),
# MAGIC 	 (20,1,'column','Column Name','Column Name having values matching Regex',1,'str','\$column','','system','2024-06-04 17:53:32.107','2024-06-04 17:53:32.107',1),
# MAGIC 	 (20,2,'regex','Regular Expression','Spark supported Regular Expressions',1,'str','','','system','2024-06-04 17:53:32.407','2024-06-04 17:53:32.407',1),
# MAGIC 	 (20,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:32.643','2024-06-04 17:53:32.643',1),
# MAGIC 	 (21,1,'column','Column Name','Column Name having values not matching Regex',1,'str','\$column','','system','2024-06-04 17:53:32.877','2024-06-04 17:53:32.877',1),
# MAGIC 	 (21,2,'regex','Regular Expression','Spark supported Regular Expressions',1,'str','','','system','2024-06-04 17:53:33.117','2024-06-04 17:53:33.117',1),
# MAGIC 	 (21,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:33.383','2024-06-04 17:53:33.383',1),
# MAGIC 	 (22,1,'column','Column Name','Column Name having values matching to Regex List',1,'str','\$column','','system','2024-06-04 17:53:33.69','2024-06-04 17:53:33.69',1),
# MAGIC 	 (22,2,'regex_list','Regular Expressions List','List of Spark supported Regular Expressions',1,'list','','','system','2024-06-04 17:53:34.023','2024-06-04 17:53:34.023',1),
# MAGIC 	 (22,3,'match_on','Match the Regex On','Use "any" if the value should match at least one regular expression in the list. Use "all" if it should match each regular expression in the list',0,'str','["any", "all"]','','system','2024-06-04 17:53:34.27','2024-06-04 17:53:34.27',1),
# MAGIC 	 (22,4,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:34.61','2024-06-04 17:53:34.61',1),
# MAGIC 	 (23,1,'column','Column Name','Column Name having values not matching to Regex List',1,'str','\$column','','system','2024-06-04 17:53:34.847','2024-06-04 17:53:34.847',1),
# MAGIC 	 (23,2,'regex_list','Regular Expressions List','List of Spark supported Regular Expressions',1,'list','','','system','2024-06-04 17:53:35.157','2024-06-04 17:53:35.157',1),
# MAGIC 	 (23,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:53:35.43','2024-06-04 17:53:35.43',1),
# MAGIC 	 (24,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:35.743','2024-06-04 17:53:35.743',1),
# MAGIC 	 (24,2,'distribution','Distribution','Distribution',1,'str','','','system','2024-06-04 17:53:35.987','2024-06-04 17:53:35.987',1),
# MAGIC 	 (24,3,'p_value','P Value','P Value',1,'float','','','system','2024-06-04 17:53:36.22','2024-06-04 17:53:36.22',1),
# MAGIC 	 (24,4,'params','Params','Params',0,'dict','','','system','2024-06-04 17:53:36.45','2024-06-04 17:53:36.45',1),
# MAGIC 	 (25,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:36.683','2024-06-04 17:53:36.683',1),
# MAGIC 	 (25,2,'value_set','Distinct Values List','Distinct Values List',1,'set','','','system','2024-06-04 17:53:36.957','2024-06-04 17:53:36.957',1),
# MAGIC 	 (25,3,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:37.19','2024-06-04 17:53:37.19',0),
# MAGIC 	 (26,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:37.423','2024-06-04 17:53:37.423',1),
# MAGIC 	 (26,2,'value_set','Distinct Values List','Distinct Values List',1,'set','','','system','2024-06-04 17:53:37.75','2024-06-04 17:53:37.75',1),
# MAGIC 	 (26,3,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:37.987','2024-06-04 17:53:37.987',0),
# MAGIC 	 (27,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:38.22','2024-06-04 17:53:38.22',1),
# MAGIC 	 (27,2,'value_set','Distinct Values List','Distinct Values List',1,'set','','','system','2024-06-04 17:53:38.457','2024-06-04 17:53:38.457',1),
# MAGIC 	 (27,3,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:38.81','2024-06-04 17:53:38.81',0),
# MAGIC 	 (28,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:39.13','2024-06-04 17:53:39.13',1),
# MAGIC 	 (28,2,'min_value','Minimum Value','Minimum Value',1,'float','','','system','2024-06-04 17:53:39.393','2024-06-04 17:53:39.393',1),
# MAGIC 	 (28,3,'max_value','Maximum Value','Maximum Value',1,'float','','','system','2024-06-04 17:53:39.867','2024-06-04 17:53:39.867',1),
# MAGIC 	 (28,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:40.17','2024-06-04 17:53:40.17',1),
# MAGIC 	 (28,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:41.01','2024-06-04 17:53:41.01',1),
# MAGIC 	 (29,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:41.27','2024-06-04 17:53:41.27',1),
# MAGIC 	 (29,2,'min_value','Minimum Value','Minimum Value',1,'float','','','system','2024-06-04 17:53:41.503','2024-06-04 17:53:41.503',1),
# MAGIC 	 (29,3,'max_value','Maximum Value','Maximum Value',1,'float','','','system','2024-06-04 17:53:41.84','2024-06-04 17:53:41.84',1),
# MAGIC 	 (29,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:42.257','2024-06-04 17:53:42.257',1),
# MAGIC 	 (29,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:42.49','2024-06-04 17:53:42.49',1),
# MAGIC 	 (30,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:42.72','2024-06-04 17:53:42.72',1),
# MAGIC 	 (30,2,'quantile_ranges','Quantile Ranges','Quantile Ranges',1,'dict','','','system','2024-06-04 17:53:42.96','2024-06-04 17:53:42.96',1),
# MAGIC 	 (30,3,'allow_relative_error','Allow Relative Error','Allow Relative Error',0,'bool','["True", "False"]','','system','2024-06-04 17:53:43.19','2024-06-04 17:53:43.19',0),
# MAGIC 	 (31,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:43.61','2024-06-04 17:53:43.61',1),
# MAGIC 	 (31,2,'min_value','Minimum Value','Minimum Value',1,'float','','','system','2024-06-04 17:53:43.847','2024-06-04 17:53:43.847',1),
# MAGIC 	 (31,3,'max_value','Maximum Value','Maximum Value',1,'float','','','system','2024-06-04 17:53:44.143','2024-06-04 17:53:44.143',1),
# MAGIC 	 (31,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:44.537','2024-06-04 17:53:44.537',1),
# MAGIC 	 (31,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:44.777','2024-06-04 17:53:44.777',1),
# MAGIC 	 (32,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:45.033','2024-06-04 17:53:45.033',1),
# MAGIC 	 (32,2,'min_value','Minimum Value','Minimum Value',1,'int','','','system','2024-06-04 17:53:45.277','2024-06-04 17:53:45.277',1),
# MAGIC 	 (32,3,'max_value','Maximum Value','Maximum Value',1,'int','','','system','2024-06-04 17:53:45.523','2024-06-04 17:53:45.523',1),
# MAGIC 	 (33,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:45.787','2024-06-04 17:53:45.787',1),
# MAGIC 	 (33,2,'min_value','Minimum Value','Minimum Value',1,'int','','','system','2024-06-04 17:53:46.223','2024-06-04 17:53:46.223',1),
# MAGIC 	 (33,3,'max_value','Maximum Value','Maximum Value',1,'int','','','system','2024-06-04 17:53:46.64','2024-06-04 17:53:46.64',1),
# MAGIC 	 (33,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:46.883','2024-06-04 17:53:46.883',1),
# MAGIC 	 (33,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:47.127','2024-06-04 17:53:47.127',1),
# MAGIC 	 (34,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:47.627','2024-06-04 17:53:47.627',1),
# MAGIC 	 (34,2,'value_set','Common Values List','Common Values List',1,'set','','','system','2024-06-04 17:53:48.15','2024-06-04 17:53:48.15',1),
# MAGIC 	 (34,3,'ties_okay','Ties Okay','Ties Okay',0,'bool','["True", "False"]','','system','2024-06-04 17:53:48.397','2024-06-04 17:53:48.397',0),
# MAGIC 	 (35,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:48.83','2024-06-04 17:53:48.83',1),
# MAGIC 	 (35,2,'min_value','Minimum Value','Minimum Value',1,'float','','','system','2024-06-04 17:53:49.443','2024-06-04 17:53:49.443',1),
# MAGIC 	 (35,3,'max_value','Maximum Value','Maximum Value',1,'float','','','system','2024-06-04 17:53:49.68','2024-06-04 17:53:49.68',1),
# MAGIC 	 (35,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:49.923','2024-06-04 17:53:49.923',1),
# MAGIC 	 (35,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:50.17','2024-06-04 17:53:50.17',1),
# MAGIC 	 (36,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:50.71','2024-06-04 17:53:50.71',1),
# MAGIC 	 (36,2,'min_value','Minimum Value','Minimum Value',1,'float','','','system','2024-06-04 17:53:51.127','2024-06-04 17:53:51.127',1),
# MAGIC 	 (36,3,'max_value','Maximum Value','Maximum Value',1,'float','','','system','2024-06-04 17:53:51.72','2024-06-04 17:53:51.72',1),
# MAGIC 	 (36,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:52.33','2024-06-04 17:53:52.33',1),
# MAGIC 	 (36,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:52.76','2024-06-04 17:53:52.76',1),
# MAGIC 	 (36,6,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:53.503','2024-06-04 17:53:53.503',0),
# MAGIC 	 (36,7,'output_strftime_format','Output String Time Format','A valid strfime format for datetime output. Only used if parse strings as datetimes is True',0,'str','','','system','2024-06-04 17:53:54.27','2024-06-04 17:53:54.27',0),
# MAGIC 	 (37,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:54.72','2024-06-04 17:53:54.72',1),
# MAGIC 	 (37,2,'min_value','Minimum Value','Minimum Value',1,'float','','','system','2024-06-04 17:53:55.287','2024-06-04 17:53:55.287',1),
# MAGIC 	 (37,3,'max_value','Maximum Value','Maximum Value',1,'float','','','system','2024-06-04 17:53:55.847','2024-06-04 17:53:55.847',1),
# MAGIC 	 (37,4,'strict_min','Strict Minimum Value','If True, values must be strictly larger than minimum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:56.217','2024-06-04 17:53:56.217',1),
# MAGIC 	 (37,5,'strict_max','Strict Maximum Value','If True, values must be strictly smaller than maximum value',1,'bool','["True", "False"]','','system','2024-06-04 17:53:57.19','2024-06-04 17:53:57.19',1),
# MAGIC 	 (37,6,'parse_strings_as_datetimes','Parse Strings as Datetimes','If True, parse minimum value, maximum value, and all non-null column values to datetimes before making comparisons',0,'bool','["True", "False"]','','system','2024-06-04 17:53:57.533','2024-06-04 17:53:57.533',0),
# MAGIC 	 (37,7,'output_strftime_format','Output String Time Format','A valid strfime format for datetime output. Only used if parse strings as datetimes is True',0,'str','','','system','2024-06-04 17:53:57.84','2024-06-04 17:53:57.84',0),
# MAGIC 	 (38,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:58.147','2024-06-04 17:53:58.147',1),
# MAGIC 	 (38,2,'partition_object','Partition Object','Partition Object',1,'dict','','','system','2024-06-04 17:53:58.377','2024-06-04 17:53:58.377',1),
# MAGIC 	 (38,3,'p','P Value','P Value',1,'float','','','system','2024-06-04 17:53:58.613','2024-06-04 17:53:58.613',1),
# MAGIC 	 (38,4,'tail_weight_holdout','Tail Weight Holdout','Tail Weight Holdout',0,'float','','','system','2024-06-04 17:53:58.853','2024-06-04 17:53:58.853',1),
# MAGIC 	 (39,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:53:59.147','2024-06-04 17:53:59.147',1),
# MAGIC 	 (39,2,'partition_object','Partition Object','Partition Object',1,'dict','','','system','2024-06-04 17:53:59.55','2024-06-04 17:53:59.55',1),
# MAGIC 	 (39,3,'p','P Value','P Value',1,'float','','','system','2024-06-04 17:53:59.787','2024-06-04 17:53:59.787',1),
# MAGIC 	 (39,4,'bootstrap_samples','Bootstrap Samples','Bootstrap Samples',0,'int','','','system','2024-06-04 17:54:00.097','2024-06-04 17:54:00.097',1),
# MAGIC 	 (39,5,'bootstrap_sample_size','Bootstrap Sample Size','Bootstrap Sample Size',0,'int','','','system','2024-06-04 17:54:00.403','2024-06-04 17:54:00.403',1),
# MAGIC 	 (40,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:54:00.817','2024-06-04 17:54:00.817',1),
# MAGIC 	 (40,2,'partition_object','Partition Object','Partition Object',1,'dict','','','system','2024-06-04 17:54:01.05','2024-06-04 17:54:01.05',1),
# MAGIC 	 (40,3,'threshold','Maximum KL Divergence Threshold','Maximum KL Divergence Threshold',1,'float','','','system','2024-06-04 17:54:01.287','2024-06-04 17:54:01.287',1),
# MAGIC 	 (40,4,'tail_weight_holdout','Tail Weight Holdout','Tail Weight Holdout',0,'float','','','system','2024-06-04 17:54:01.533','2024-06-04 17:54:01.533',1),
# MAGIC 	 (40,5,'internal_weight_holdout','Internal Weight Holdout','Internal Weight Holdout',0,'float','','','system','2024-06-04 17:54:01.767','2024-06-04 17:54:01.767',1),
# MAGIC 	 (40,6,'bucketize_data','Bucketize Data','Bucketize Data',0,'bool','["True", "False"]','','system','2024-06-04 17:54:02.253','2024-06-04 17:54:02.253',1),
# MAGIC 	 (41,1,'column_A','Column A Name','Column A Name',1,'str','\$column','','system','2024-06-04 17:54:02.663','2024-06-04 17:54:02.663',1),
# MAGIC 	 (41,2,'column_B','Column B Name','Column B Name',1,'str','\$column','','system','2024-06-04 17:54:03.363','2024-06-04 17:54:03.363',1),
# MAGIC 	 (41,3,'ignore_row_if','Ignore Row If','Ignore Row If',0,'str','','','system','2024-06-04 17:54:03.617','2024-06-04 17:54:03.617',0),
# MAGIC 	 (42,1,'column_A','Column A Name','Column A Name',1,'str','\$column','','system','2024-06-04 17:54:03.997','2024-06-04 17:54:03.997',1),
# MAGIC 	 (42,2,'column_B','Column B Name','Column B Name',1,'str','\$column','','system','2024-06-04 17:54:04.237','2024-06-04 17:54:04.237',1),
# MAGIC 	 (42,3,'or_equal','Or Equal','Or Equal',1,'bool','["True", "False"]','','system','2024-06-04 17:54:04.47','2024-06-04 17:54:04.47',1),
# MAGIC 	 (42,4,'allow_cross_type_comparisons','Allow Cross Type Comparisons','If True, allow comparisons between types (e.g. integer and string). Otherwise, attempting such comparisons will raise an exception',0,'bool','["True", "False"]','','system','2024-06-04 17:54:04.813','2024-06-04 17:54:04.813',0),
# MAGIC 	 (42,5,'ignore_row_if','Ignore Row If','Ignore Row If',0,'str','','','system','2024-06-04 17:54:05.94','2024-06-04 17:54:05.94',0),
# MAGIC 	 (43,1,'column_A','Column A Name','Column A Name',1,'str','\$column','','system','2024-06-04 17:54:06.533','2024-06-04 17:54:06.533',1),
# MAGIC 	 (43,2,'column_B','Column B Name','Column B Name',1,'str','\$column','','system','2024-06-04 17:54:06.777','2024-06-04 17:54:06.777',1),
# MAGIC 	 (43,3,'value_pairs_set','Value Pairs Set','Value Pairs Set',1,'list','','','system','2024-06-04 17:54:07.067','2024-06-04 17:54:07.067',1),
# MAGIC 	 (43,4,'ignore_row_if','Ignore Row If','Ignore Row If',0,'str','','','system','2024-06-04 17:54:07.32','2024-06-04 17:54:07.32',0),
# MAGIC 	 (44,1,'column_list','Column List','Column List',1,'list','\$column','','system','2024-06-04 17:54:07.56','2024-06-04 17:54:07.56',1),
# MAGIC 	 (44,2,'ignore_row_if','Ignore Row If','Ignore Row If',0,'str','','','system','2024-06-04 17:54:07.91','2024-06-04 17:54:07.91',0),
# MAGIC 	 (45,1,'column_list','Column List','Column List',1,'list','\$column','','system','2024-06-04 17:54:08.16','2024-06-04 17:54:08.16',1),
# MAGIC 	 (45,2,'sum_total','Sum Total','Sum Total',1,'int','','','system','2024-06-04 17:54:08.433','2024-06-04 17:54:08.433',1),
# MAGIC 	 (45,3,'ignore_row_if','Ignore Row If','Ignore Row If',0,'str','','','system','2024-06-04 17:54:08.903','2024-06-04 17:54:08.903',0),
# MAGIC 	 (46,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:54:09.363','2024-06-04 17:54:09.363',1),
# MAGIC 	 (46,2,'type_','Data Type','Data Type',1,'str','','','system','2024-06-04 17:54:09.597','2024-06-04 17:54:09.597',1),
# MAGIC 	 (46,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:54:09.88','2024-06-04 17:54:09.88',1),
# MAGIC 	 (47,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:54:10.117','2024-06-04 17:54:10.117',1),
# MAGIC 	 (47,2,'type_','Data Type','Data Type',1,'str','','','system','2024-06-04 17:54:10.447','2024-06-04 17:54:10.447',1),
# MAGIC 	 (47,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:54:10.753','2024-06-04 17:54:10.753',1),
# MAGIC 	 (48,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:54:11.063','2024-06-04 17:54:11.063',1),
# MAGIC 	 (48,2,'type_list','Data Types List','Data Types List',1,'str','','','system','2024-06-04 17:54:11.367','2024-06-04 17:54:11.367',1),
# MAGIC 	 (48,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:54:11.77','2024-06-04 17:54:11.77',1),
# MAGIC 	 (49,1,'column','Column Name','Column Name',1,'str','\$column','','system','2024-06-04 17:54:12.183','2024-06-04 17:54:12.183',1),
# MAGIC 	 (49,2,'threshold','Maximum Z-score Threshold','Maximum Z-score Threshold',1,'float','','','system','2024-06-04 17:54:12.42','2024-06-04 17:54:12.42',1),
# MAGIC 	 (49,3,'mostly','Success Threshold','Success Threshold is an optional argument ranging from 0 to 1. E.g. 0.8 for 80%. If the threshold percentage of values does not satisfy the check, it will make the rule as failure.',0,'float','','','system','2024-06-04 17:54:12.657','2024-06-04 17:54:12.657',1),
# MAGIC 	 (49,4,'double_sided','Double Sided','Double Sided',1,'bool','["True", "False"]','','system','2024-06-04 17:54:12.893','2024-06-04 17:54:12.893',1),
# MAGIC 	 (50,1,'foreign_key_column_name','Foreign Key Column Name','Foreign Key Column Name',1,'str','','','system','2024-06-04 17:54:13.127','2024-06-04 17:54:13.127',1),
# MAGIC 	 (50,2,'primary_key_column_name','Primary Key Column Name','Primary Key Column Name',1,'str','','','system','2024-06-04 17:54:13.36','2024-06-04 17:54:13.36',1),
# MAGIC 	 (50,3,'primary_key_dataset_location','Primary Key Dataset Location','Primary Key Dataset Location',1,'str','','','system','2024-06-04 17:54:13.597','2024-06-04 17:54:13.597',1),
# MAGIC 	 (50,4,'primary_key_dataset_format','Primary Key Dataset Format','Primary Key Dataset Format',1,'str','','','system','2024-06-04 17:54:13.85','2024-06-04 17:54:13.85',1),
# MAGIC 	 (51,2,'metric','Metric','Specify the type of data metric to evaluate, such as average, duplicate count, or sum, etc.',1,'str','["avg","avg_length","duplicate_count","duplicate_percent","max","min","max_length","min_length","row_count","sum","missing_count","missing_percent"]','','system','2024-06-04 17:54:14.177','2024-06-04 17:54:14.177',1),
# MAGIC 	 (51,1,'column_name','Column Name','Select the name of the column to apply the rule on.',0,'str','\$column','','system','2024-06-04 17:54:14.563','2024-06-04 17:54:14.563',1),
# MAGIC 	 (51,3,'operator','Operator','Specify the logical comparison operator, like =, <, >, or between, etc.',1,'str','["=","<",">","<=",">=","!=","between","not between"]','','system','2024-06-04 17:54:15.073','2024-06-04 17:54:15.073',1),
# MAGIC 	 (51,4,'threshold','Threshold Value','Define the threshold value against which the metric is compared.',0,'str','','','system','2024-06-04 17:54:15.363','2024-06-04 17:54:15.363',1),
# MAGIC 	 (51,7,'check_name','Check Name','Provide a user defined rule name for this specific rule.',1,'str','','','system','2024-06-04 17:54:15.773','2024-06-04 17:54:15.773',1),
# MAGIC 	 (52,2,'operator','Operator','Specify the logical comparison operator, like =, <, >, or between, etc.',1,'str','["=","<",">","<=",">=","!=","between","not between"]','','system','2024-06-04 17:54:16.037','2024-06-04 17:54:16.037',1),
# MAGIC 	 (52,3,'threshold','Threshold Value','Define the threshold value against which the metric is compared.',0,'str','','','system','2024-06-04 17:54:16.55','2024-06-04 17:54:16.55',1),
# MAGIC 	 (52,6,'check_name','Check Name','Provide a user defined rule name for this specific rule.',1,'str','','','system','2024-06-04 17:54:16.783','2024-06-04 17:54:16.783',1),
# MAGIC 	 (52,1,'query','Query','A user-defined SQL query which should return a numeric value to compare with threshold.',1,'str','','','system','2024-06-04 17:54:17.09','2024-06-04 17:54:17.09',1),
# MAGIC 	 (53,1,'column_name','Primary Column','Select the Primary Column from the primary table to be cross checked.',1,'str','\$column','','system','2024-06-04 17:54:17.323','2024-06-04 17:54:17.323',1),
# MAGIC 	 (53,3,'reference_column','Reference Column','Provide the foreign-key column name in the reference table used for comparison.',1,'str','','','system','2024-06-04 17:54:17.567','2024-06-04 17:54:17.567',1),
# MAGIC 	 (53,4,'check_name','Check Name','Provide a user defined rule name for this specific rule.',1,'str','','','system','2024-06-04 17:54:17.8','2024-06-04 17:54:17.8',1),
# MAGIC 	 (53,2,'reference_table','Reference Table Name','Provide the table name that serves as the foreign-key reference for validation. Follow the format <catalog_name>.<database_name>.<table_name>',1,'str','','','system','2024-06-04 17:54:18.12','2024-06-04 17:54:18.12',1),
# MAGIC 	 (54,1,'column_name','Column Name','Select the name of the column to apply the rule on.',0,'str','\$column','','system','2024-06-04 17:54:18.44','2024-06-04 17:54:18.44',1),
# MAGIC 	 (54,5,'operator','Operator','Specify the logical comparison operator, like =, <, >, or between, etc.',1,'str','["=","<",">","<=",">=","!=","between","not between"]','','system','2024-06-04 17:54:18.677','2024-06-04 17:54:18.677',1),
# MAGIC 	 (54,6,'threshold','Threshold','Define the threshold value against which the metric is compared.',0,'str','','','system','2024-06-04 17:54:18.907','2024-06-04 17:54:18.907',1),
# MAGIC 	 (54,2,'config_key','Key','Specifiy the validation type, such as format, length, or regex, etc.',1,'str','["valid format","valid length","valid max","valid max length","valid min","valid min length","valid regex","valid values"]','','system','2024-06-04 17:54:19.15','2024-06-04 17:54:19.15',1),
# MAGIC 	 (54,3,'config_value','Value','Define the value that the key is checked against.',1,'str','','','system','2024-06-04 17:54:19.38','2024-06-04 17:54:19.38',1),
# MAGIC 	 (54,9,'check_name','Check Name','Provide a user defined rule name for this specific rule.',1,'str','','','system','2024-06-04 17:54:19.617','2024-06-04 17:54:19.617',1),
# MAGIC 	 (55,2,'check_name','Check Name','Provide a user defined rule name for this specific rule.',1,'str','','','system','2024-06-04 17:54:19.847','2024-06-04 17:54:19.847',1),
# MAGIC 	 (55,1,'reference_table','Reference Table Name','The table that serves as the foreign-key reference for validation. Follow the format <catalog_name>.<database_name>.<table_name>',1,'str','','','system','2024-06-04 17:54:20.08','2024-06-04 17:54:20.08',1),
# MAGIC 	 (56,2,'column_name','Column Names','Select the list of column names to apply the rule on.',1,'list','\$column','','system','2024-06-04 17:54:20.347','2024-06-04 17:54:20.347',1),
# MAGIC 	 (56,3,'check_name','Check Name','Provide a user defined rule name for this specific rule.',1,'str','','','system','2024-06-04 17:54:20.687','2024-06-04 17:54:20.687',1),
# MAGIC 	 (54,4,'metric','Metric','Specify the metric (invalid_count/invalid_percent) to evaluate the result of validation',1,'str','["invalid_count","invalid_percent"]','','system','2024-06-04 17:54:21.197','2024-06-04 17:54:21.197',1),
# MAGIC 	 (56,1,'check_type','Check Type','Specify the Check Type (unwanted_column/column_exist) to validate the schema',1,'str','["unwanted_column","column_exist"]','','system','2024-06-04 17:54:21.433','2024-06-04 17:54:21.433',1),
# MAGIC 	 (51,5,'min_value','Minimum Value','Define the lowest acceptable value for a rule.',0,'float','','','system','2024-10-22 08:56:29.79','2024-10-22 08:56:29.79',1),
# MAGIC 	 (51,6,'max_value','Maximum Value','Define the highest acceptable value for a rule.',0,'float','','','system','2024-10-22 08:57:31.023','2024-10-22 08:57:31.023',1),
# MAGIC 	 (52,4,'min_value','Minimum Value','Define the lowest acceptable value for a rule.',0,'float','','','system','2024-10-22 08:58:59.133','2024-10-22 08:58:59.133',1),
# MAGIC 	 (52,5,'max_value','Maximum Value','Define the highest acceptable value for a rule.',0,'float','','','system','2024-10-22 08:59:34.407','2024-10-22 08:59:34.407',1),
# MAGIC 	 (54,7,'min_value','Minimum Value','Define the lowest acceptable value for a rule.',0,'float','','','system','2024-10-22 09:01:17.953','2024-10-22 09:01:17.953',1),
# MAGIC 	 (54,8,'max_value','Maximum Value','Define the highest acceptable value for a rule.',0,'float','','','system','2024-10-22 09:01:50.817','2024-10-22 09:01:50.817',1)
# MAGIC

# COMMAND ----------

