import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'

import Header from '../Header'
import {employmentTypesList, salaryRangesList} from '../../App'

import './index.css'

const apiStatus = {
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class Jobs extends Component {
  state = {
    profileDetails: {},
    jobsList: [],
    employmentTypes: [],
    salaryRange: '',
    searchInput: '',
    jobsStatus: apiStatus.loading,
    profileStatus: apiStatus.loading,
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileStatus: apiStatus.loading})
    const jwtToken = Cookies.get('jwt_token')

    const response = await fetch('https://apis.ccbp.in/profile', {
      headers: {Authorization: `Bearer ${jwtToken}`},
    })

    if (response.ok) {
      const data = await response.json()
      this.setState({
        profileDetails: data.profile_details,
        profileStatus: apiStatus.success,
      })
    } else {
      this.setState({profileStatus: apiStatus.failure})
    }
  }

  getJobs = async () => {
    this.setState({jobsStatus: apiStatus.loading})
    const {employmentTypes, salaryRange, searchInput} = this.state
    const jwtToken = Cookies.get('jwt_token')

    const jobsApiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentTypes.join(
      ',',
    )}&minimum_package=${salaryRange}&search=${searchInput}`

    const response = await fetch(jobsApiUrl, {
      headers: {Authorization: `Bearer ${jwtToken}`},
    })

    if (response.ok) {
      const data = await response.json()
      this.setState({jobsList: data.jobs, jobsStatus: apiStatus.success})
    } else {
      this.setState({jobsStatus: apiStatus.failure})
    }
  }

  onChangeEmploymentType = event => {
    const {value} = event.target
    this.setState(
      prevState => ({
        employmentTypes: prevState.employmentTypes.includes(value)
          ? prevState.employmentTypes.filter(each => each !== value)
          : [...prevState.employmentTypes, value],
      }),
      this.getJobs,
    )
  }

  onChangeSalaryRange = event => {
    this.setState({salaryRange: event.target.value}, this.getJobs)
  }

  renderProfile = () => {
    const {profileStatus, profileDetails} = this.state

    if (profileStatus === apiStatus.loading) {
      return (
        <div data-testid="loader">
          <Loader type="ThreeDots" />
        </div>
      )
    }

    if (profileStatus === apiStatus.failure) {
      return (
        <button type="button" onClick={this.getProfile}>
          Retry
        </button>
      )
    }

    return (
      <div className="profile-card">
        <img
          src={profileDetails.profile_image_url}
          alt="profile"
          className="profile-image"
        />
        <h1 className="profile-name">{profileDetails.name}</h1>
        <p className="profile-bio">{profileDetails.short_bio}</p>
      </div>
    )
  }

  /* 🔥 MAIN FIX IS HERE 🔥 */
  renderJobsList = () => {
    const {jobsList} = this.state

    if (jobsList.length === 0) {
      return (
        <div className="no-jobs-view">
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
          />
          <h1>No Jobs Found</h1>
          <p>We could not find any jobs. Try other filters</p>
        </div>
      )
    }

    return (
      <ul className="jobs-list">
        {jobsList.map(job => (
          <Link to={`/jobs/${job.id}`} className="job-link" key={job.id}>
            <li className="job-item">
              <img
                src={job.company_logo_url}
                alt="company logo"
                className="company-logo"
              />

              <h1>{job.title}</h1>
              <p>{job.rating}</p>
              <p>{job.location}</p>
              <p>{job.employment_type}</p>

              <h1>Description</h1>
              <p>{job.job_description}</p>
            </li>
          </Link>
        ))}
      </ul>
    )
  }

  renderJobsSection = () => {
    const {jobsStatus} = this.state

    if (jobsStatus === apiStatus.loading) {
      return (
        <div data-testid="loader">
          <Loader type="ThreeDots" />
        </div>
      )
    }

    if (jobsStatus === apiStatus.failure) {
      return (
        <div className="failure-view">
          <img
            src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
            alt="failure view"
          />
          <h1>Oops! Something Went Wrong</h1>
          <p>We cannot seem to find the page you are looking for</p>
          <button type="button" onClick={this.getJobs}>
            Retry
          </button>
        </div>
      )
    }

    return this.renderJobsList()
  }

  render() {
    const {searchInput} = this.state

    return (
      <>
        <Header />
        <div className="jobs-container">
          <div className="filters-container">
            {this.renderProfile()}

            <h1>Type of Employment</h1>
            <ul>
              {employmentTypesList.map(each => (
                <li key={each.employmentTypeId}>
                  <input
                    type="checkbox"
                    id={each.employmentTypeId}
                    value={each.employmentTypeId}
                    onChange={this.onChangeEmploymentType}
                  />
                  <label htmlFor={each.employmentTypeId}>{each.label}</label>
                </li>
              ))}
            </ul>

            <h1>Salary Range</h1>
            <ul>
              {salaryRangesList.map(each => (
                <li key={each.salaryRangeId}>
                  <input
                    type="radio"
                    id={each.salaryRangeId}
                    name="salary"
                    value={each.salaryRangeId}
                    onChange={this.onChangeSalaryRange}
                  />
                  <label htmlFor={each.salaryRangeId}>{each.label}</label>
                </li>
              ))}
            </ul>
          </div>

          <div className="jobs-content">
            <div className="search-container">
              <input
                type="search"
                placeholder="Search"
                value={searchInput}
                onChange={event =>
                  this.setState({searchInput: event.target.value})
                }
              />
              <button
                type="button"
                data-testid="searchButton"
                onClick={this.getJobs}
              >
                <BsSearch />
              </button>
            </div>

            {this.renderJobsSection()}
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
