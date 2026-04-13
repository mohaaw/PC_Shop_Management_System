import { useState, useEffect, useCallback } from 'react';
import { useAppTranslation } from '../contexts/LocaleContext';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  TablePagination,
  Snackbar,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  AccessTime,
  Task,
  Person,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import {
  employeeService,
  Employee,
  CreateEmployeeDto,
  Attendance,
  Task as TaskType,
} from '../services/employeeService';

const statusColors: Record<string, string> = {
  active: '#4caf50',
  inactive: '#9e9e9e',
  suspended: '#ff9800',
  terminated: '#f44336',
};

interface EmployeeFormData {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  hireDate: string;
  salary: string;
  commissionRate: string;
}

const emptyFormData: EmployeeFormData = {
  employeeCode: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  position: '',
  department: '',
  hireDate: '',
  salary: '',
  commissionRate: '',
};

export default function Employees() {
  const { t } = useAppTranslation('employees');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openTaskDialog, setOpenTaskDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [formData, setFormData] = useState<EmployeeFormData>(emptyFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [tasks, setTasks] = useState<TaskType[]>([]);
  const [taskFormData, setTaskFormData] = useState({ title: '', description: '', priority: 'medium' as 'low' | 'medium' | 'high' });
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });
  const [employeeStats, setEmployeeStats] = useState<any>(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {
        page: page + 1,
        limit: rowsPerPage,
      };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (departmentFilter) params.department = departmentFilter;

      const response = await employeeService.getEmployees(params);
      setEmployees(response.data.data || []);
      setTotalEmployees(response.data.meta?.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToFetch'));
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm, statusFilter, departmentFilter, t]);

  const fetchTodayAttendance = useCallback(async () => {
    try {
      const response = await employeeService.getTodayAttendance();
      setTodayAttendance(response.data);
    } catch (err) {
      console.error('Failed to fetch today attendance');
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
    fetchTodayAttendance();
  }, [fetchEmployees, fetchTodayAttendance]);

  const handleSearch = () => {
    setPage(0);
    fetchEmployees();
  };

  const handleOpenDialog = (employee?: Employee) => {
    if (employee) {
      setIsEditing(true);
      setSelectedEmployee(employee);
      setFormData({
        employeeCode: employee.employeeCode,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        phone: employee.phone || '',
        position: employee.position || '',
        department: employee.department || '',
        hireDate: employee.hireDate ? new Date(employee.hireDate).toISOString().split('T')[0] : '',
        salary: employee.salary?.toString() || '',
        commissionRate: employee.commissionRate.toString(),
      });
    } else {
      setIsEditing(false);
      setSelectedEmployee(null);
      setFormData(emptyFormData);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(emptyFormData);
    setIsEditing(false);
    setSelectedEmployee(null);
  };

  const handleSaveEmployee = async () => {
    try {
      const data: CreateEmployeeDto = {
        employeeCode: formData.employeeCode,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        position: formData.position || undefined,
        department: formData.department || undefined,
        hireDate: formData.hireDate || undefined,
        salary: formData.salary ? parseFloat(formData.salary) : undefined,
        commissionRate: formData.commissionRate ? parseFloat(formData.commissionRate) : 0,
      };

      if (isEditing && selectedEmployee) {
        await employeeService.updateEmployee(selectedEmployee.id, data);
        setSnackbar({ open: true, message: t('messages.updated'), severity: 'success' });
      } else {
        await employeeService.createEmployee(data);
        setSnackbar({ open: true, message: t('messages.created'), severity: 'success' });
      }
      handleCloseDialog();
      fetchEmployees();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToSave'),
        severity: 'error',
      });
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm(t('messages.confirmDelete'))) return;
    try {
      await employeeService.deleteEmployee(id);
      setSnackbar({ open: true, message: t('messages.deleted'), severity: 'success' });
      fetchEmployees();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToDelete'),
        severity: 'error',
      });
    }
  };

  const handleViewEmployee = async (id: string) => {
    try {
      const employee = await employeeService.getEmployee(id);
      setSelectedEmployee(employee);
      setOpenViewDialog(true);
      setActiveTab(0);

      // Fetch stats
      const stats = await employeeService.getStatistics(id);
      setEmployeeStats(stats);

      // Fetch attendance
      const attendance = await employeeService.getAttendance(id);
      setAttendanceRecords(attendance.data.attendances || []);

      // Fetch tasks
      const tasksData = await employeeService.getTasks(id);
      setTasks(tasksData.data.data || []);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToFetch'),
        severity: 'error',
      });
    }
  };

  const handleClockIn = async (employeeId: string) => {
    try {
      await employeeService.clockIn(employeeId);
      setSnackbar({ open: true, message: t('messages.clockedIn'), severity: 'success' });
      fetchTodayAttendance();
      if (selectedEmployee) {
        const attendance = await employeeService.getAttendance(selectedEmployee.id);
        setAttendanceRecords(attendance.data.attendances || []);
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToClockIn'),
        severity: 'error',
      });
    }
  };

  const handleClockOut = async (employeeId: string) => {
    try {
      await employeeService.clockOut(employeeId);
      setSnackbar({ open: true, message: t('messages.clockedOut'), severity: 'success' });
      fetchTodayAttendance();
      if (selectedEmployee) {
        const attendance = await employeeService.getAttendance(selectedEmployee.id);
        setAttendanceRecords(attendance.data.attendances || []);
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToClockOut'),
        severity: 'error',
      });
    }
  };

  const handleCreateTask = async () => {
    if (!selectedEmployee || !taskFormData.title) return;
    try {
      await employeeService.createTask({
        employeeId: selectedEmployee.id,
        title: taskFormData.title,
        description: taskFormData.description,
        priority: taskFormData.priority,
      });
      setSnackbar({ open: true, message: t('messages.taskCreated'), severity: 'success' });
      setOpenTaskDialog(false);
      setTaskFormData({ title: '', description: '', priority: 'medium' });
      const tasksData = await employeeService.getTasks(selectedEmployee.id);
      setTasks(tasksData.data.data || []);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToCreateTask'),
        severity: 'error',
      });
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: string) => {
    try {
      await employeeService.updateTask(taskId, { status: status as any });
      setSnackbar({ open: true, message: t('messages.taskUpdated'), severity: 'success' });
      if (selectedEmployee) {
        const tasksData = await employeeService.getTasks(selectedEmployee.id);
        setTasks(tasksData.data.data || []);
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToUpdateTask'),
        severity: 'error',
      });
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading && employees.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          {t('actions.addEmployee')}
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.totalEmployees')}
                  </Typography>
                  <Typography variant="h4">{totalEmployees}</Typography>
                </Box>
                <Person color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.activeToday')}
                  </Typography>
                  <Typography variant="h4">{todayAttendance?.summary?.totalClockedIn || 0}</Typography>
                </Box>
                <AccessTime color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.activeEmployees')}
                  </Typography>
                  <Typography variant="h4">{employees.filter((e) => e.status === 'active').length}</Typography>
                </Box>
                <CheckCircle color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.pendingTasks')}
                  </Typography>
                  <Typography variant="h4">
                    {employees.reduce((sum, e) => sum + (e._count?.tasks || 0), 0)}
                  </Typography>
                </Box>
                <Task color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Today's Attendance Summary */}
      {todayAttendance && (
        <Paper sx={{ mb: 3, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            {t('attendance.title')}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={3}>
              <Typography color="text.secondary">{t('attendance.present')}</Typography>
              <Typography variant="h5" color="success.main">
                {todayAttendance.summary?.present || 0}
              </Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography color="text.secondary">{t('attendance.late')}</Typography>
              <Typography variant="h5" color="warning.main">
                {todayAttendance.summary?.late || 0}
              </Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography color="text.secondary">{t('attendance.totalClockedIn')}</Typography>
              <Typography variant="h5">{todayAttendance.summary?.totalClockedIn || 0}</Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography color="text.secondary">{t('attendance.date')}</Typography>
              <Typography variant="h5">
                {todayAttendance.date ? new Date(todayAttendance.date).toLocaleDateString() : 'N/A'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Filters */}
      <Paper sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder={t('filters.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>{t('filters.status')}</InputLabel>
              <Select
                value={statusFilter}
                label={t('filters.status')}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">{t('filters.allStatuses')}</MenuItem>
                <MenuItem value="active">{t('statuses.active')}</MenuItem>
                <MenuItem value="inactive">{t('statuses.inactive')}</MenuItem>
                <MenuItem value="suspended">{t('statuses.suspended')}</MenuItem>
                <MenuItem value="terminated">{t('statuses.terminated')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>{t('filters.department')}</InputLabel>
              <Select
                value={departmentFilter}
                label={t('filters.department')}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">{t('filters.allDepartments')}</MenuItem>
                <MenuItem value="Management">{t('departments.management')}</MenuItem>
                <MenuItem value="Sales">{t('departments.sales')}</MenuItem>
                <MenuItem value="Warehouse">{t('departments.warehouse')}</MenuItem>
                <MenuItem value="Accounting">{t('departments.accounting')}</MenuItem>
                <MenuItem value="Technical">{t('departments.technical')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button fullWidth variant="contained" onClick={handleSearch}>
              {t('filters.search')}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Employees Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('table.code')}</TableCell>
              <TableCell>{t('table.name')}</TableCell>
              <TableCell>{t('table.email')}</TableCell>
              <TableCell>{t('table.phone')}</TableCell>
              <TableCell>{t('table.position')}</TableCell>
              <TableCell>{t('table.department')}</TableCell>
              <TableCell>{t('table.status')}</TableCell>
              <TableCell>{t('table.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell>{employee.employeeCode}</TableCell>
                <TableCell>{`${employee.firstName} ${employee.lastName}`}</TableCell>
                <TableCell>{employee.email}</TableCell>
                <TableCell>{employee.phone || '-'}</TableCell>
                <TableCell>{employee.position || '-'}</TableCell>
                <TableCell>{employee.department || '-'}</TableCell>
                <TableCell>
                  <Chip
                    label={employee.status}
                    sx={{
                      backgroundColor: statusColors[employee.status],
                      color: '#fff',
                    }}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => handleViewEmployee(employee.id)}>
                    <Search />
                  </IconButton>
                  <IconButton size="small" color="primary" onClick={() => handleOpenDialog(employee)}>
                    <Edit />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDeleteEmployee(employee.id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {employees.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  {t('messages.noEmployees')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={totalEmployees}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* Add/Edit Employee Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? t('form.editTitle') : t('form.addTitle')}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label={t('form.employeeCode')}
              fullWidth
              required
              value={formData.employeeCode}
              onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
              disabled={isEditing}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label={t('form.firstName')}
                  fullWidth
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label={t('form.lastName')}
                  fullWidth
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </Grid>
            </Grid>
            <TextField
              label={t('form.email')}
              type="email"
              fullWidth
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <TextField
              label={t('form.phone')}
              fullWidth
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <TextField
              label={t('form.position')}
              fullWidth
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>{t('form.department')}</InputLabel>
              <Select
                label={t('form.department')}
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                <MenuItem value="Management">{t('departments.management')}</MenuItem>
                <MenuItem value="Sales">{t('departments.sales')}</MenuItem>
                <MenuItem value="Warehouse">{t('departments.warehouse')}</MenuItem>
                <MenuItem value="Accounting">{t('departments.accounting')}</MenuItem>
                <MenuItem value="Technical">{t('departments.technical')}</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={t('form.hireDate')}
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={formData.hireDate}
              onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
            />
            <TextField
              label={t('form.salary')}
              type="number"
              fullWidth
              value={formData.salary}
              onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
            />
            <TextField
              label={t('form.commissionRate')}
              type="number"
              fullWidth
              value={formData.commissionRate}
              onChange={(e) => setFormData({ ...formData, commissionRate: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>{t('form.cancel')}</Button>
          <Button
            variant="contained"
            onClick={handleSaveEmployee}
            disabled={
              !formData.employeeCode || !formData.firstName || !formData.lastName || !formData.email
            }
          >
            {t('form.save')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Employee Dialog */}
      <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="md" fullWidth>
        {selectedEmployee && (
          <>
            <DialogTitle>
              {selectedEmployee.firstName} {selectedEmployee.lastName} ({selectedEmployee.employeeCode})
            </DialogTitle>
            <DialogContent>
              <Tabs value={activeTab} onChange={(_e, v) => setActiveTab(v)} sx={{ mb: 2 }}>
                <Tab label={t('viewDialog.details')} />
                <Tab label={t('viewDialog.attendance')} />
                <Tab label={t('viewDialog.tasks')} />
                <Tab label={t('viewDialog.commissions')} />
              </Tabs>

              {activeTab === 0 && (
                <Box>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.email')}
                      </Typography>
                      <Typography>{selectedEmployee.email}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.phone')}
                      </Typography>
                      <Typography>{selectedEmployee.phone || t('viewDialog.phone')}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.position')}
                      </Typography>
                      <Typography>{selectedEmployee.position || t('viewDialog.position')}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.department')}
                      </Typography>
                      <Typography>{selectedEmployee.department || t('viewDialog.department')}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.hireDate')}
                      </Typography>
                      <Typography>
                        {selectedEmployee.hireDate
                          ? new Date(selectedEmployee.hireDate).toLocaleDateString()
                          : t('viewDialog.phone')}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.commissionRate')}
                      </Typography>
                      <Typography>{selectedEmployee.commissionRate}%</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        {t('viewDialog.status')}
                      </Typography>
                      <Chip
                        label={selectedEmployee.status}
                        sx={{
                          backgroundColor: statusColors[selectedEmployee.status],
                          color: '#fff',
                        }}
                      />
                    </Grid>
                  </Grid>

                  {/* Clock In/Out */}
                  <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<AccessTime />}
                      onClick={() => handleClockIn(selectedEmployee.id)}
                    >
                      {t('viewDialog.clockIn')}
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      startIcon={<Cancel />}
                      onClick={() => handleClockOut(selectedEmployee.id)}
                    >
                      {t('viewDialog.clockOut')}
                    </Button>
                  </Box>

                  {/* Stats */}
                  {employeeStats && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        {t('stats.statistics')}
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography color="text.secondary">{t('stats.totalSales')}</Typography>
                          <Typography variant="h6">{employeeStats.sales?.total || 0}</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography color="text.secondary">{t('stats.totalRevenue')}</Typography>
                          <Typography variant="h6">
                            ${employeeStats.sales?.revenue?.toFixed(2) || '0.00'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography color="text.secondary">{t('stats.totalCommissions')}</Typography>
                          <Typography variant="h6">
                            ${employeeStats.commissions?.total?.toFixed(2) || '0.00'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography color="text.secondary">{t('stats.pendingCommissions')}</Typography>
                          <Typography variant="h6">
                            ${employeeStats.commissions?.pending?.toFixed(2) || '0.00'}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  )}
                </Box>
              )}

              {activeTab === 1 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    {t('viewDialog.attendance')}
                  </Typography>
                  {attendanceRecords.length > 0 ? (
                    <List>
                      {attendanceRecords.map((record) => (
                        <ListItem key={record.id}>
                          <ListItemText
                            primary={new Date(record.date).toLocaleDateString()}
                            secondary={`Clock In: ${new Date(record.clockIn).toLocaleTimeString()} | Clock Out: ${record.clockOut ? new Date(record.clockOut).toLocaleTimeString() : 'Not clocked out'} | Status: ${record.status}`}
                          />
                          <Chip
                            label={record.status}
                            size="small"
                            color={record.status === 'present' ? 'success' : record.status === 'late' ? 'warning' : 'default'}
                          />
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography color="text.secondary">{t('attendance.noRecords')}</Typography>
                  )}
                </Box>
              )}

              {activeTab === 2 && (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">{t('viewDialog.tasks')}</Typography>
                    <Button
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={() => setOpenTaskDialog(true)}
                    >
                      {t('viewDialog.addTask')}
                    </Button>
                  </Box>
                  {tasks.length > 0 ? (
                    <List>
                      {tasks.map((task) => (
                        <ListItem key={task.id}>
                          <ListItemText
                            primary={task.title}
                            secondary={task.description || `Priority: ${task.priority} | Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}`}
                          />
                          <Box>
                            <Chip
                              label={task.status}
                              size="small"
                              color={task.status === 'completed' ? 'success' : task.status === 'in_progress' ? 'primary' : 'default'}
                              sx={{ mr: 1 }}
                            />
                            {task.status !== 'completed' && (
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleUpdateTaskStatus(task.id, 'completed')}
                              >
                                <CheckCircle />
                              </IconButton>
                            )}
                          </Box>
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography color="text.secondary">{t('tasks.noTasks')}</Typography>
                  )}
                </Box>
              )}

              {activeTab === 3 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    {t('viewDialog.commissions')}
                  </Typography>
                  {employeeStats && (
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={4}>
                        <Typography color="text.secondary">{t('commissions.total')}</Typography>
                        <Typography variant="h6">
                          ${employeeStats.commissions?.total?.toFixed(2) || '0.00'}
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography color="text.secondary">{t('commissions.paid')}</Typography>
                        <Typography variant="h6" color="success.main">
                          ${employeeStats.commissions?.paid?.toFixed(2) || '0.00'}
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography color="text.secondary">{t('commissions.pending')}</Typography>
                        <Typography variant="h6" color="warning.main">
                          ${employeeStats.commissions?.pending?.toFixed(2) || '0.00'}
                        </Typography>
                      </Grid>
                    </Grid>
                  )}
                  <Typography color="text.secondary">
                    {t('commissions.detailsMessage')}
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenViewDialog(false)}>{t('viewDialog.close')}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Add Task Dialog */}
      <Dialog open={openTaskDialog} onClose={() => setOpenTaskDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('taskDialog.title')}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label={t('taskDialog.taskTitle')}
              fullWidth
              required
              value={taskFormData.title}
              onChange={(e) => setTaskFormData({ ...taskFormData, title: e.target.value })}
            />
            <TextField
              label={t('taskDialog.description')}
              multiline
              rows={3}
              fullWidth
              value={taskFormData.description}
              onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>{t('taskDialog.priority')}</InputLabel>
              <Select
                label={t('taskDialog.priority')}
                value={taskFormData.priority}
                onChange={(e) =>
                  setTaskFormData({ ...taskFormData, priority: e.target.value as 'low' | 'medium' | 'high' })
                }
              >
                <MenuItem value="low">{t('taskDialog.low')}</MenuItem>
                <MenuItem value="medium">{t('taskDialog.medium')}</MenuItem>
                <MenuItem value="high">{t('taskDialog.high')}</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTaskDialog(false)}>{t('taskDialog.cancel')}</Button>
          <Button variant="contained" onClick={handleCreateTask} disabled={!taskFormData.title}>
            {t('taskDialog.create')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
