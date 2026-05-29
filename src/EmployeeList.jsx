import React from 'react'
import { Badge, Button, Table, Card, Modal } from 'react-bootstrap'
import { useLocation, Link } from 'react-router-dom'
import EmployeeFilter from './EmployeeFilter.jsx'
import EmployeeAdd from './EmployeeAdd.jsx'

function EmployeeTable(props) {
    // GET THE URL
    const { search } = useLocation()
    // GET THE PARAMETERS FROM THE URL
    const query = new URLSearchParams(search)
    // GET THE 'EMPLOYED' PARAMETER SPECIFICALLY
    const q = query.get('employed')

    const employeeRows = props.employees
        .filter(employee => (q ? String(employee.currentlyEmployed) === q : true))
        .map(employee => 
        <EmployeeRow 
            key={employee._id} 
            employee={employee} 
            deleteEmployee={props.deleteEmployee} />)
    return (
        <Card>
            <Card.Header as="h5">All Employees <Badge bg="secondary">{employeeRows.length}</Badge></Card.Header>
            <Card.Body> 
                <Card.Text>
                    <Table striped size="sm">
                        <thead>
                            <tr>

                                <th>Name</th>
                                <th>Extension</th>
                                <th>Email</th>
                                <th>Title</th>
                                <th>Date Hired</th>
                                <th>Currently Employed?</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {employeeRows}
                        </tbody>
                    </Table>
                </Card.Text>
            </Card.Body>
        </Card>
    )
}

 class EmployeeRow extends React.Component {
     constructor (props) {
        super(props)
        this.state = {
            modalVisible: false,
        }
        this.handleYes = this.handleYes.bind(this)
        this.handleNo = this.handleNo.bind(this)
        this.toggleModal = this.toggleModal.bind(this)
        this.onDeleteClick = this.onDeleteClick.bind(this)
     }  
    
     toggleModal() {
        if (this.state.modalVisible) {
            this.setState({ modalVisible: false, })
        }  else {
            this.setState({ modalVisible: true, })
        }
    }

    handleYes() {
        this.props.deleteEmployee(this.props.employee._id)
        this.setState({ modalVisible: false, }) 
    }
   handleNo() {
        this.setState({ modalVisible: false, }) 
    }

    onDeleteClick() {
        this.toggleModal()
    }

    render() {
    const { employee } = this.props
    return (
        <>
        <tr>
            <td><Link to={`/edit/${employee._id}`}>{employee.name}</Link></td>
            <td>{employee.extension}</td>
            <td>{employee.email}</td>
            <td>{employee.title}</td>
            <td>{employee.dateHired.toDateString()}</td>
            <td>{employee.currentlyEmployed ? 'Yes' : 'No'}</td>
            <td><Button variant="danger" size="sm" onClick={this.onDeleteClick}>X</Button>
            
                <Modal show={this.state.modalVisible} onHide={this.toggleModal} centered> 

                    <Modal.Header closeButton>
                        <Modal.Title>Delete Employee?</Modal.Title>
                    </Modal.Header>

                        <Modal.Body>
                                Are you sure to delete this employee?
                        </Modal.Body>

                    <Modal.Footer>
                        <Button 
                        type="submit" 
                        variant="danger" size="sm" 
                        className="mt-4" 
                        onClick={this.handleNo}>
                            Cancel</Button>
                        <Button 
                        type="submit" 
                        variant="success" size="sm" 
                        className="mt-4" 
                        onClick={this.handleYes}>
                            Yes</Button>
                    </Modal.Footer>
                </Modal>             
           
            </td>
        </tr>

        
       
      </>  


    )
}
}

export default class EmployeeList extends React.Component {
    constructor() {
        super()
        this.state = { employees: [] }
        this.createEmployee = this.createEmployee.bind(this)
        this.deleteEmployee = this.deleteEmployee.bind(this)
    }
    componentDidMount() {
        this.loadData()
    }
    loadData() {
        fetch('/api/employees')
        .then(response => response.json())
        .then(data => {
            // console.log('Total count of employees:', data.count)
            data.employees.forEach(employee => {
                employee.dateHired = new Date(employee.dateHired)
            })
            this.setState({ employees: data.employees })
        })
        .catch(err => {console.log(err)})
    }
    createEmployee(employee) {
        fetch('/api/employees', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(employee),
        })
        .then(response => response.json())
        .then(newEmployee => {
            newEmployee.employee.dateHired = new Date(newEmployee.employee.dateHired)
            const newEmployees = this.state.employees.concat(newEmployee.employee)
            this.setState({ employees: newEmployees })
            console.log('Total count of employees:', newEmployees.length)
        })
        .catch(err => {console.log(err)})
    }
    deleteEmployee(id) {
        fetch(`/api/employees/${id}`, { method: 'DELETE' })
        .then(response => {
            if (!response.ok) {
                console.log('Failed to delete employee.')
            } else {
                this.loadData()
            }
        })
    }
    render() {
        return (
            <React.Fragment>
                <EmployeeAdd createEmployee={this.createEmployee} />
                <EmployeeFilter />
                <EmployeeTable employees={this.state.employees} deleteEmployee={this.deleteEmployee} />
                
            </React.Fragment>
        )
    }
}